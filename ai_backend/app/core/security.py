from __future__ import annotations

from jose import JWTError, jwt
from fastapi import HTTPException, status

from app.core.config import settings


def verify_jwt(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.jwt_access_secret, algorithms=["HS256"])
        return payload
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


def require_internal_token(token: str) -> None:
    if not token or token != settings.internal_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid internal token")

