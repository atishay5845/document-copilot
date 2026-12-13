from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from pydantic import AliasChoices, BaseModel, ConfigDict, Field
from supabase import AsyncClient

from app.auth.dependencies import CurrentUser, get_access_token, get_current_user
from app.chat.streaming import STUB_REPLY, build_stream
from app.database.supabase import create_user_client, get_service_role_client

router = APIRouter(prefix="/chat", tags=["chat"])


class ThreadCreate(BaseModel):
    title: str | None = None


class ThreadResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: str | None
    created_at: datetime
    updated_at: datetime


class MessageResponse(BaseModel):
    id: uuid.UUID
    thread_id: uuid.UUID
    role: str
    content: str
    message: dict[str, Any] | None
    created_at: datetime


class UIMessagePart(BaseModel):
    model_config = ConfigDict(extra="allow")

    type: str
    text: str | None = None


class UIMessage(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str | None = None
    role: Literal["system", "user", "assistant"]
    parts: list[UIMessagePart] | None = None
    content: str | None = None


class ChatStreamRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)

    thread_id: uuid.UUID = Field(
        validation_alias=AliasChoices("threadId", "id"),
    )
    messages: list[UIMessage]


def _extract_user_text(message: UIMessage) -> str:
    if message.parts is not None:
        return "".join(
            part.text or ""
            for part in message.parts
            if part.type == "text"
        )
    return message.content or ""


async def get_chat_client(
    access_token: Annotated[str, Depends(get_access_token)],
) -> AsyncClient:
    return await create_user_client(access_token)


ChatClient = Annotated[AsyncClient, Depends(get_chat_client)]
CurrentChatUser = Annotated[CurrentUser, Depends(get_current_user)]
ServiceClient = Annotated[AsyncClient, Depends(get_service_role_client)]


async def _require_owned_thread(
    thread_id: uuid.UUID,
    current_user: CurrentUser,
    service_client: AsyncClient,
) -> None:
    result = await (
        service_client.table("chat_threads")
        .select("user_id")
        .eq("id", str(thread_id))
        .limit(1)
        .execute()
    )
    threads = result.data or []
    if not threads:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat thread not found",
        )
    if str(threads[0]["user_id"]) != str(current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this chat thread",
        )


@router.get("/threads", response_model=list[ThreadResponse])
async def list_threads(
    current_user: CurrentChatUser,
    client: ChatClient,
) -> list[ThreadResponse]:
    result = await (
        client.table("chat_threads")
        .select("*")
        .eq("user_id", str(current_user.id))
        .order("updated_at", desc=True)
        .execute()
    )
    return [ThreadResponse.model_validate(row) for row in result.data or []]


@router.post(
    "/threads",
    response_model=ThreadResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_thread(
    request: ThreadCreate,
    current_user: CurrentChatUser,
    client: ChatClient,
    service_client: ServiceClient,
) -> ThreadResponse:
    await (
        service_client.table("users")
        .upsert(
            {"id": str(current_user.id), "email": current_user.email},
            on_conflict="id",
        )
        .execute()
    )
    result = await (
        client.table("chat_threads")
        .insert(
            {
                "user_id": str(current_user.id),
                "title": request.title,
            }
        )
        .select("*")
        .single()
        .execute()
    )
    return ThreadResponse.model_validate(result.data)


@router.get(
    "/threads/{thread_id}/messages",
    response_model=list[MessageResponse],
)
async def list_messages(
    thread_id: uuid.UUID,
    current_user: CurrentChatUser,
    client: ChatClient,
    service_client: ServiceClient,
) -> list[MessageResponse]:
    await _require_owned_thread(thread_id, current_user, service_client)
    result = await (
        client.table("chat_messages")
        .select("*")
        .eq("thread_id", str(thread_id))
        .order("created_at")
        .execute()
    )
    return [MessageResponse.model_validate(row) for row in result.data or []]


async def _persist_turn(
    *,
    request: ChatStreamRequest,
    user_message: UIMessage,
    user_content: str,
    assistant_id: str,
    client: AsyncClient,
    current_user: CurrentUser,
) -> None:
    user_payload = user_message.model_dump(mode="json", exclude_none=True)
    assistant_payload = {
        "id": assistant_id,
        "role": "assistant",
        "parts": [{"type": "text", "text": STUB_REPLY}],
    }

    await client.table("chat_messages").insert(
        [
            {
                "thread_id": str(request.thread_id),
                "role": "user",
                "content": user_content,
                "message": user_payload,
            },
            {
                "thread_id": str(request.thread_id),
                "role": "assistant",
                "content": STUB_REPLY,
                "message": assistant_payload,
            },
        ]
    ).execute()
    await (
        client.table("chat_threads")
        .update({"updated_at": datetime.now(UTC).isoformat()})
        .eq("id", str(request.thread_id))
        .eq("user_id", str(current_user.id))
        .execute()
    )


@router.post("/stream")
async def stream_chat(
    request: ChatStreamRequest,
    current_user: CurrentChatUser,
    client: ChatClient,
    service_client: ServiceClient,
) -> StreamingResponse:
    await _require_owned_thread(
        request.thread_id,
        current_user,
        service_client,
    )
    if not request.messages or request.messages[-1].role != "user":
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="The last chat message must be from the user",
        )

    user_message = request.messages[-1]
    user_content = _extract_user_text(user_message)
    if not user_content.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="The latest user message must contain text",
        )

    assistant_id = str(uuid.uuid4())
    return build_stream(
        assistant_id=assistant_id,
        persist_turn=lambda: _persist_turn(
            request=request,
            user_message=user_message,
            user_content=user_content,
            assistant_id=assistant_id,
            client=client,
            current_user=current_user,
        ),
    )
