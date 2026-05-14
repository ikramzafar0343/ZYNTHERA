from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, Field


class ChatMessageRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    message: str = Field(min_length=1, max_length=4000)
    user_id: str | None = Field(default=None, max_length=128)


class ChatResponse(BaseModel):
    response: str
    intent: str
    sentiment: str
    emotion: str
    risk_level: str
    recommendations: list[str]
    requires_professional_help: bool
    emergency_resources: list[str]
    confidence: float
    timestamp: datetime


class ChatHistoryItem(BaseModel):
    role: str
    content: str
    created_at: datetime
    intent: str | None = None
    sentiment: str | None = None
    emotion: str | None = None
    risk_level: str | None = None

