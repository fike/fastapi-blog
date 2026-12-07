from datetime import timedelta

import jwt
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.services.security import (
    ALGORITHM,
    authenticate_user,
    create_access_token,
)

client = TestClient(app)


def test_auth_user(db):
    res = authenticate_user(db, "leodoe1", "leodoepass")
    assert res is False


def test_create_access_token():
    data = {"sub": "johndoe"}
    expire_delta = ""
    result = create_access_token(data, expire_delta)
    assert result is not None


def test_create_and_decode_access_token():
    token = create_access_token(
        {"sub": "johndoe"}, expires_delta=timedelta(minutes=5)
    )
    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
    assert payload["sub"] == "johndoe"


def test_invalid_bearer_token_rejected():
    response = client.get(
        "/users/me/posts",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert response.status_code == 401
