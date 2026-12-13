from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.chat import router as chat_router
from app.auth.dependencies import CurrentUser, get_current_user
from app.config import settings

app = FastAPI(title="Document Copilot")
app.include_router(chat_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/auth/me")
async def auth_me(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> dict[str, str]:
    return {
        "id": str(current_user.id),
        "email": current_user.email,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", reload=True)
