from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_auth_me_rejects_missing_bearer_token() -> None:
    response = client.get("/auth/me")

    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}
