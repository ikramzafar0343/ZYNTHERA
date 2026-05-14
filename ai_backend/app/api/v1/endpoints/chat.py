from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_internal_token, verify_jwt
from app.db.session import get_db
from app.schemas.chat import ChatMessageRequest, ChatResponse, ChatHistoryItem
from app.services.chat_service import ChatService


router = APIRouter(tags=["chat"])


async def _auth(
    authorization: str | None = Header(default=None),
    x_internal_token: str | None = Header(default=None),
):
    if x_internal_token:
        require_internal_token(x_internal_token)
        return {"mode": "internal"}
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")
    token = authorization.split(" ", 1)[1].strip()
    payload = verify_jwt(token)
    return {"mode": "jwt", "payload": payload}


@router.post("/chat/message", response_model=ChatResponse)
async def post_message(req: ChatMessageRequest, db: AsyncIOMotorDatabase = Depends(get_db), auth=Depends(_auth)):
    svc = ChatService(db)
    user_id = req.user_id
    if not user_id and auth.get("payload"):
        user_id = str(auth["payload"].get("id") or auth["payload"].get("sub") or "") or None
    result = await svc.handle_message(session_id=req.session_id, user_id=user_id, message=req.message)
    
    # Ensure timestamp is set correctly and avoid duplicate keyword arguments
    if "timestamp" in result:
        del result["timestamp"]
        
    return ChatResponse(**result, timestamp=datetime.now(timezone.utc))


@router.get("/chat/history/{session_id}", response_model=list[ChatHistoryItem])
async def get_history(session_id: str, db: AsyncIOMotorDatabase = Depends(get_db), _auth=Depends(_auth)):
    svc = ChatService(db)
    return await svc.get_history(session_id=session_id)


@router.delete("/chat/history/{session_id}")
async def delete_history(session_id: str, db: AsyncIOMotorDatabase = Depends(get_db), _auth=Depends(_auth)):
    svc = ChatService(db)
    await svc.delete_history(session_id=session_id)
    return {"success": True}
