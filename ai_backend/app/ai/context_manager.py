from __future__ import annotations

import json
from typing import Any

import redis
from motor.motor_asyncio import AsyncIOMotorDatabase


class ContextManager:
    def __init__(self, db: AsyncIOMotorDatabase, redis_url: str):
        self.db = db
        if redis_url:
            try:
                self.redis = redis.Redis.from_url(redis_url, decode_responses=True)
                self.redis.ping()
            except Exception:
                self.redis = None
        else:
            self.redis = None

    async def get_recent_messages(self, session_id: str, limit: int = 10) -> list[dict[str, Any]]:
        cursor = (
            self.db.chat_messages.find({"session_id": session_id})
            .sort("created_at", -1)
            .limit(limit)
        )
        rows = await cursor.to_list(length=limit)
        return [{"role": r["role"], "content": r["content"]} for r in reversed(rows)]

    def update_session_state(
        self,
        session_id: str,
        user_id: str | None,
        intent: str,
        sentiment: str,
        emotion: str,
        risk_level: str,
    ) -> None:
        if not self.redis:
            return
        key = f"session:{session_id}:state"
        state = {
            "user_id": user_id,
            "last_intent": intent,
            "last_sentiment": sentiment,
            "last_emotion": emotion,
            "last_risk": risk_level,
        }
        self.redis.setex(key, 60 * 60 * 24, json.dumps(state))
