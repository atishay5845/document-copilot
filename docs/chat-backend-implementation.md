# Phase 3 Chat Backend Implementation

## Goal and scope

Implement the Phase 3 backend chat slice: authenticated thread operations, message history, and an AI SDK-compatible stream with a stubbed assistant response. Persist completed turns to the existing `chat_threads` and `chat_messages` tables.

This phase does not add retrieval, OpenAI/PydanticAI generation, citation handling, or schema changes. Those belong to later phases and the existing schema already provides the required chat tables.

## Existing backend pieces

- `app/auth/dependencies.py` provides `get_current_user` and the verified user ID.
- `app/database/supabase.py` provides a user-scoped Supabase client and a service-role client.
- `app/database/models/chat_thread.py` and `app/database/models/chat_message.py` describe the existing schema.
- `app/main.py` registers the FastAPI application and currently has health and auth routes.

Use the existing stack and helpers; no new runtime dependency is planned.

## Proposed API

All endpoints require `Authorization: Bearer <supabase_access_token>`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/chat/threads` | List the authenticated user's threads, ordered by most recently updated. |
| `POST` | `/chat/threads` | Create a thread owned by the authenticated user and return it. |
| `GET` | `/chat/threads/{thread_id}/messages` | Return the thread's messages in chronological order. |
| `POST` | `/chat/stream` | Accept an AI SDK chat request, stream a stub assistant response, and persist the completed turn. |

Use Pydantic request/response models at the HTTP boundary. Thread and message IDs are UUIDs; malformed IDs should be rejected as invalid input. Thread creation may accept an optional title; if omitted, the title remains unset for now.

The stream request will use `threadId` as described in the architecture document and also accept the AI SDK chat `id` field as an alias for that same thread ID. It includes the messages needed to identify the latest user turn. The frontend currently has no AI SDK package installed, so the implementation will emit the AI SDK UI Message Stream Protocol v1, and the frontend must verify/use that protocol when its chat transport is added. The stub response should be predictable and streamed in small text chunks so the client can exercise its streaming UI.

## Ownership and database access

1. Authenticate each request with `get_current_user` before performing chat work.
2. Set `user_id` from the verified `CurrentUser`; never trust a user ID supplied by the request.
3. Use the user-scoped Supabase client for normal thread and message reads/writes so database RLS remains active.
4. For a requested thread, perform an explicit ownership check to preserve the required `403` behavior when the thread exists but belongs to someone else. The service-role client may be used for this narrow lookup because RLS can otherwise make another user's row indistinguishable from a missing row. Do not use the service-role client for the subsequent user data operation.
5. Return `404` when the thread does not exist and `403` when it exists but is owned by a different user. Apply the same rule to history and streaming requests.
6. Filter thread queries by both the requested thread ID and authenticated user ID. For message queries, filter by thread ID after the ownership check; the existing message RLS policy additionally enforces ownership through the parent thread.
7. Before creating a thread, upsert the authenticated user into the public `users` table with the service-role client. The chat schema has a foreign key to this table, and the current auth flow does not create that profile row. Use only the verified user ID and email from `CurrentUser`.

## Request and persistence flow

For `POST /chat/stream`:

1. Authenticate the request and validate the incoming AI SDK message payload.
2. Check thread existence and ownership before producing a response.
3. Extract the latest user message and convert its text/content into the `chat_messages` representation. Reject requests without a valid user turn.
4. Produce the deterministic stub assistant text and emit the SDK-compatible streaming events.
5. Only after the stub generation completes successfully, persist the user and assistant messages together. Store `role` and `content`; retain the original UI message JSON in the nullable `message` column when useful for client round-tripping.
6. Update the thread's `updated_at` to reflect the completed turn. The model's SQLAlchemy `onupdate` behavior is not necessarily triggered by Supabase REST writes, so this should be set explicitly.

If generation fails or the stream is cancelled before completion, do not persist a completed assistant turn. Surface failures as an error response/stream according to the installed AI SDK protocol; do not return a success-shaped fallback.

## Code organization

Keep the implementation focused and consistent with the backend layout:

- `app/api/chat.py` — routes, request/response models, and dependency wiring.
- `app/main.py` — include the chat router.
- `app/chat/streaming.py` — construct the stub stream in the verified AI SDK format, if the route becomes too large to keep clear.
- `tests/test_chat.py` — route and ownership tests, using existing test conventions and mocked Supabase boundaries.

The separate streaming module is only needed if the stream encoding warrants it; avoid adding layers solely for the stub.

## Tests and verification

Add focused tests that cover:

- Missing/invalid authentication is rejected before chat/database work.
- Thread list and create operations use the authenticated user's ID.
- Message history is ordered and only returned for the owned thread.
- A missing thread returns `404`; another user's thread returns `403` for history and streaming.
- The stream uses the AI SDK-compatible response format and contains the full stub reply.
- A completed stream persists exactly one user message and one assistant message and updates the thread timestamp.
- A failed or cancelled generation does not persist a completed pair.

Run the backend's fast test suite (no live Supabase or OpenAI calls). The frontend currently has no AI SDK package or chat transport, so verify the protocol against that client when the frontend chat transport is added. Once the implementation is confirmed, update the Phase 3 backend checkboxes in `docs/todos.md` to reflect the actual state.

## Implementation order

1. Add schemas and thread/history routes.
2. Add the ownership-check helper and test `403`/`404` behavior.
3. Add the stream request parsing and stub stream.
4. Persist the completed user/assistant pair and update thread activity.
5. Run focused tests and check the response against the installed AI SDK.
