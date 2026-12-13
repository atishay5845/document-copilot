from __future__ import annotations

import asyncio
import json
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient

from app.api.chat import get_chat_client
from app.auth.dependencies import CurrentUser, get_current_user
from app.chat.streaming import build_stream
from app.database.supabase import get_service_role_client
from app.main import app

_USER = CurrentUser(
    id=uuid.UUID("f3bb64c0-e13f-40c3-9638-5cc86ae7871c"),
    email="analyst@example.com",
)


class FakeResponse:
    def __init__(self, data: Any) -> None:
        self.data = data


class FakeQuery:
    def __init__(self, client: FakeSupabase, table: str) -> None:
        self.client = client
        self.table_name = table
        self.operation = "select"
        self.payload: Any = None
        self.filters: list[tuple[str, str]] = []
        self.ordering: tuple[str, bool] | None = None
        self.is_single = False

    def select(self, _columns: str) -> FakeQuery:
        return self

    def insert(self, payload: Any) -> FakeQuery:
        self.operation = "insert"
        self.payload = payload
        return self

    def upsert(self, payload: Any, **_kwargs: Any) -> FakeQuery:
        self.operation = "upsert"
        self.payload = payload
        return self

    def update(self, payload: Any) -> FakeQuery:
        self.operation = "update"
        self.payload = payload
        return self

    def eq(self, column: str, value: str) -> FakeQuery:
        self.filters.append((column, value))
        return self

    def order(self, column: str, desc: bool = False) -> FakeQuery:
        self.ordering = (column, desc)
        return self

    def limit(self, _count: int) -> FakeQuery:
        return self

    def single(self) -> FakeQuery:
        self.is_single = True
        return self

    async def execute(self) -> FakeResponse:
        rows = self.client.tables.setdefault(self.table_name, [])
        if self.operation == "upsert":
            existing = next(
                (row for row in rows if row["id"] == self.payload["id"]),
                None,
            )
            if existing is None:
                rows.append(dict(self.payload))
            else:
                existing.update(self.payload)
            return FakeResponse(None)

        if self.operation == "insert":
            payloads = self.payload if isinstance(self.payload, list) else [self.payload]
            inserted = []
            now = datetime.now(UTC).isoformat()
            for payload in payloads:
                row = dict(payload)
                row.setdefault("id", str(uuid.uuid4()))
                row.setdefault("created_at", now)
                if self.table_name == "chat_threads":
                    row.setdefault("updated_at", now)
                rows.append(row)
                inserted.append(row)
            return FakeResponse(inserted[0] if self.is_single else inserted)

        matching = [
            row
            for row in rows
            if all(str(row.get(column)) == value for column, value in self.filters)
        ]
        if self.operation == "update":
            for row in matching:
                row.update(self.payload)
            return FakeResponse(matching)

        if self.ordering is not None:
            column, desc = self.ordering
            matching.sort(key=lambda row: row[column], reverse=desc)
        return FakeResponse(matching)


class FakeSupabase:
    def __init__(self) -> None:
        self.tables: dict[str, list[dict[str, Any]]] = {}

    def table(self, name: str) -> FakeQuery:
        return FakeQuery(self, name)


@pytest.fixture
def chat_client():
    fake_supabase = FakeSupabase()

    async def provide_client() -> FakeSupabase:
        return fake_supabase

    async def provide_service_client() -> FakeSupabase:
        return fake_supabase

    app.dependency_overrides[get_current_user] = lambda: _USER
    app.dependency_overrides[get_chat_client] = provide_client
    app.dependency_overrides[get_service_role_client] = provide_service_client
    try:
        with TestClient(app) as client:
            yield client, fake_supabase
    finally:
        app.dependency_overrides.clear()


def _create_thread(client: TestClient) -> dict[str, Any]:
    response = client.post("/chat/threads", json={"title": "Quarterly filings"})
    assert response.status_code == 201
    return response.json()


def test_chat_endpoints_require_authentication() -> None:
    with TestClient(app) as client:
        response = client.get("/chat/threads")

    assert response.status_code == 401


def test_create_and_list_threads_are_scoped_to_current_user(chat_client) -> None:
    client, fake_supabase = chat_client

    created = _create_thread(client)
    listed = client.get("/chat/threads")

    assert created["user_id"] == str(_USER.id)
    assert listed.status_code == 200
    assert [thread["id"] for thread in listed.json()] == [created["id"]]
    assert fake_supabase.tables["users"] == [
        {"id": str(_USER.id), "email": _USER.email}
    ]


def test_history_is_ordered_and_other_users_threads_are_forbidden(
    chat_client,
) -> None:
    client, fake_supabase = chat_client
    created = _create_thread(client)
    thread_id = created["id"]
    older = (datetime.now(UTC) - timedelta(minutes=1)).isoformat()
    newer = datetime.now(UTC).isoformat()
    fake_supabase.tables["chat_messages"] = [
        {
            "id": str(uuid.uuid4()),
            "thread_id": thread_id,
            "role": "assistant",
            "content": "Answer",
            "message": None,
            "created_at": newer,
        },
        {
            "id": str(uuid.uuid4()),
            "thread_id": thread_id,
            "role": "user",
            "content": "Question",
            "message": None,
            "created_at": older,
        },
    ]

    history = client.get(f"/chat/threads/{thread_id}/messages")
    assert history.status_code == 200
    assert [message["content"] for message in history.json()] == [
        "Question",
        "Answer",
    ]

    other_user_thread_id = str(uuid.uuid4())
    fake_supabase.tables["chat_threads"].append(
        {
            "id": other_user_thread_id,
            "user_id": str(uuid.uuid4()),
            "title": None,
            "created_at": newer,
            "updated_at": newer,
        }
    )
    forbidden = client.get(
        f"/chat/threads/{other_user_thread_id}/messages",
    )
    missing = client.get(f"/chat/threads/{uuid.uuid4()}/messages")

    assert forbidden.status_code == 403
    assert missing.status_code == 404


def test_stream_emits_ai_sdk_events_and_persists_completed_turn(
    chat_client,
) -> None:
    client, fake_supabase = chat_client
    thread = _create_thread(client)

    response = client.post(
        "/chat/stream",
        json={
            "threadId": thread["id"],
            "messages": [
                {
                    "id": "user-message-id",
                    "role": "user",
                    "parts": [{"type": "text", "text": "Summarize revenue."}],
                }
            ],
        },
    )
    events = [
        json.loads(line[6:])
        for line in response.text.splitlines()
        if line.startswith("data: ") and line != "data: [DONE]"
    ]
    text = "".join(
        event["delta"]
        for event in events
        if event["type"] == "text-delta"
    )
    saved_messages = fake_supabase.tables["chat_messages"]

    assert response.status_code == 200
    assert response.headers["x-vercel-ai-ui-message-stream"] == "v1"
    assert text == "This is a stubbed assistant response."
    assert [message["role"] for message in saved_messages] == [
        "user",
        "assistant",
    ]
    assert saved_messages[0]["content"] == "Summarize revenue."
    assert saved_messages[1]["content"] == text
    assert events[-1] == {"type": "finish", "finishReason": "stop"}
    assert (
        fake_supabase.tables["chat_threads"][0]["updated_at"]
        != thread["updated_at"]
    )


def test_stream_rejects_empty_user_text_without_persisting(chat_client) -> None:
    client, fake_supabase = chat_client
    thread = _create_thread(client)

    response = client.post(
        "/chat/stream",
        json={
            "threadId": thread["id"],
            "messages": [
                {
                    "role": "user",
                    "parts": [{"type": "text", "text": "  "}],
                }
            ],
        },
    )

    assert response.status_code == 422
    assert fake_supabase.tables.get("chat_messages", []) == []


def test_stream_forbids_another_users_thread(chat_client) -> None:
    client, fake_supabase = chat_client
    thread_id = str(uuid.uuid4())
    timestamp = datetime.now(UTC).isoformat()
    fake_supabase.tables["chat_threads"] = [
        {
            "id": thread_id,
            "user_id": str(uuid.uuid4()),
            "title": None,
            "created_at": timestamp,
            "updated_at": timestamp,
        }
    ]

    response = client.post(
        "/chat/stream",
        json={
            "threadId": thread_id,
            "messages": [
                {
                    "role": "user",
                    "parts": [{"type": "text", "text": "Hello"}],
                }
            ],
        },
    )

    assert response.status_code == 403
    assert fake_supabase.tables.get("chat_messages", []) == []


def test_stream_reports_persistence_failure_without_finish_event() -> None:
    response = build_stream(
        assistant_id="assistant-id",
        persist_turn=lambda: _raise_connection_error(),
    )

    async def consume() -> bytes:
        chunks = []
        try:
            async for chunk in response.body_iterator:
                chunks.append(chunk)
        except httpx.ConnectError:
            pass
        return b"".join(chunks)

    body = asyncio.run(consume()).decode()

    assert '"type":"error"' in body
    assert '"type":"finish"' not in body


def test_cancelled_stream_does_not_persist_turn() -> None:
    persisted = False

    async def persist_turn() -> None:
        nonlocal persisted
        persisted = True

    response = build_stream(
        assistant_id="assistant-id",
        persist_turn=persist_turn,
    )

    async def cancel_after_start() -> None:
        iterator = response.body_iterator
        await anext(iterator)
        await iterator.aclose()

    asyncio.run(cancel_after_start())

    assert not persisted


async def _raise_connection_error() -> None:
    raise httpx.ConnectError("Supabase is unavailable")
