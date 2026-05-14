from __future__ import annotations

from datetime import datetime, timezone
from cachetools import TTLCache
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.ai.context_manager import ContextManager
from app.ai.crisis_detector import CrisisDetector
from app.ai.emotion_detector import EmotionDetector
from app.ai.intent_classifier import IntentClassifier
from app.ai.recommendation_engine import RecommendationEngine
from app.ai.response_generator import ResponseGenerator
from app.ai.sentiment_analyzer import SentimentAnalyzer
from app.ai.safety_guard import SafetyGuard
from app.core.config import settings


class ChatbotEngine:
    _singleton = None

    def __new__(cls, db: AsyncIOMotorDatabase):
        if cls._singleton is None:
            cls._singleton = super().__new__(cls)
            cls._singleton._init_once(db)
        return cls._singleton

    def _init_once(self, db: AsyncIOMotorDatabase) -> None:
        self.db = db
        self.intent = IntentClassifier(model_dir=settings.model_dir, intents_path=settings.intents_path)
        self.sentiment = SentimentAnalyzer()
        self.emotion = EmotionDetector(intents_path=settings.intents_path)
        self.crisis = CrisisDetector()
        self.recs = RecommendationEngine(intents_path=settings.intents_path)
        self.responses = ResponseGenerator(intents_path=settings.intents_path)
        self.safety = SafetyGuard()
        self.context = ContextManager(db=db, redis_url=settings.redis_url)
        self._cache = TTLCache(maxsize=4096, ttl=60)

    async def respond(self, session_id: str, user_id: str | None, message: str) -> dict:
        key = (session_id, message.strip().lower())
        if key in self._cache:
            return self._cache[key]

        history = await self.context.get_recent_messages(session_id=session_id, limit=10)

        intent_label, intent_conf = self.intent.predict(message)
        sentiment_label, sentiment_conf = self.sentiment.analyze(message)
        emotion_label, emotion_conf = self.emotion.detect(message)
        risk_level = self.crisis.assess(message)

        recommendations = self.recs.recommend(intent=intent_label, emotion=emotion_label, sentiment=sentiment_label)

        response_text = self.responses.generate(
            message=message,
            history=history,
            intent=intent_label,
            sentiment=sentiment_label,
            emotion=emotion_label,
            risk_level=risk_level,
            recommendations=recommendations,
        )

        guarded = self.safety.apply(
            response=response_text,
            risk_level=risk_level,
            intent=intent_label,
        )

        result = {
            "response": guarded.response,
            "intent": intent_label,
            "sentiment": sentiment_label,
            "emotion": emotion_label,
            "risk_level": risk_level,
            "recommendations": recommendations,
            "requires_professional_help": guarded.requires_professional_help,
            "emergency_resources": guarded.emergency_resources,
            "confidence": float(round(min(intent_conf, sentiment_conf, emotion_conf), 2)),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        self.context.update_session_state(
            session_id=session_id,
            user_id=user_id,
            intent=intent_label,
            sentiment=sentiment_label,
            emotion=emotion_label,
            risk_level=risk_level,
        )

        self._cache[key] = result
        return result
