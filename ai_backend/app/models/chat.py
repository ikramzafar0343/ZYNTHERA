from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    session_id: str
    user_id: Optional[str] = None
    role: str
    content: str
    intent: Optional[str] = None
    sentiment: Optional[str] = None
    emotion: Optional[str] = None
    risk_level: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
