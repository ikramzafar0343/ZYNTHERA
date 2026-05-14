from __future__ import annotations

import json


class RecommendationEngine:
    def __init__(self, intents_path: str):
        self.intent_recs: dict[str, list[str]] = {}
        try:
            with open(intents_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            for item in data.get("intents", []):
                self.intent_recs[item["intent"]] = list(item.get("coping_strategies", []))
        except Exception:
            self.intent_recs = {}

        self.defaults = [
            "4-7-8 breathing",
            "Grounding: 5-4-3-2-1 senses",
            "Short walk and hydration",
            "Write one small next step",
        ]

    def recommend(self, intent: str, emotion: str, sentiment: str) -> list[str]:
        recs = list(self.intent_recs.get(intent, []))
        if not recs:
            recs = self.defaults[:]
        if sentiment in {"negative", "severe_negative"} and "Progressive muscle relaxation" not in recs:
            recs.append("Progressive muscle relaxation")
        if emotion == "fear" and "Box breathing" not in recs:
            recs.append("Box breathing")
        return recs[:6]

