from __future__ import annotations

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.ai.chatbot_engine import ChatbotEngine
from app.models.chat import ChatMessage


class ChatService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.engine = ChatbotEngine(db)

    async def handle_message(self, session_id: str, user_id: str | None, message: str) -> dict:
        user_msg = ChatMessage(
            session_id=session_id,
            user_id=user_id,
            role="user",
            content=message,
        )
        await self.db.chat_messages.insert_one(user_msg.model_dump())

        result = await self.engine.respond(session_id=session_id, user_id=user_id, message=message)

        ai_msg = ChatMessage(
            session_id=session_id,
            user_id=user_id,
            role="assistant",
            content=result["response"],
            intent=result.get("intent"),
            sentiment=result.get("sentiment"),
            emotion=result.get("emotion"),
            risk_level=result.get("risk_level"),
        )
        await self.db.chat_messages.insert_one(ai_msg.model_dump())

        return result

    async def get_history(self, session_id: str) -> list[dict]:
        cursor = (
            self.db.chat_messages.find({"session_id": session_id})
            .sort("created_at", 1)
        )
        rows = await cursor.to_list(length=100)
        return [
            {
                "role": r["role"],
                "content": r["content"],
                "created_at": r["created_at"],
                "intent": r.get("intent"),
                "sentiment": r.get("sentiment"),
                "emotion": r.get("emotion"),
                "risk_level": r.get("risk_level"),
            }
            for r in rows
        ]

    async def delete_history(self, session_id: str) -> None:
        await self.db.chat_messages.delete_many({"session_id": session_id})
