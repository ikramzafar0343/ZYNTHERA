from fastapi.testclient import TestClient

from app.main import create_app


def test_chat_requires_auth():
    app = create_app()
    client = TestClient(app)
    r = client.post("/api/v1/chat/message", json={"session_id": "s1", "message": "hi"})
    assert r.status_code == 401

