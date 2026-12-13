from __future__ import annotations

import json
from collections.abc import AsyncIterator, Awaitable, Callable

import httpx
from fastapi.responses import StreamingResponse
from postgrest.exceptions import APIError

STUB_REPLY = "This is a stubbed assistant response."
_STREAM_HEADERS = {
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
    "x-vercel-ai-ui-message-stream": "v1",
}


def _event(payload: dict[str, object] | str) -> bytes:
    if isinstance(payload, str):
        data = payload
    else:
        data = json.dumps(payload, separators=(",", ":"))
    return f"data: {data}\n\n".encode()


def build_stream(
    *,
    assistant_id: str,
    persist_turn: Callable[[], Awaitable[None]],
) -> StreamingResponse:
    async def stream() -> AsyncIterator[bytes]:
        yield _event({"type": "start", "messageId": assistant_id})
        yield _event({"type": "text-start", "id": assistant_id})
        for offset in range(0, len(STUB_REPLY), 8):
            yield _event(
                {
                    "type": "text-delta",
                    "id": assistant_id,
                    "delta": STUB_REPLY[offset : offset + 8],
                }
            )
        try:
            await persist_turn()
        except (APIError, httpx.HTTPError):
            yield _event(
                {
                    "type": "error",
                    "errorText": "Unable to persist the completed chat turn.",
                }
            )
            raise
        yield _event({"type": "text-end", "id": assistant_id})
        yield _event({"type": "finish", "finishReason": "stop"})
        yield _event("[DONE]")

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers=_STREAM_HEADERS,
    )
