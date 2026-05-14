from __future__ import annotations

import json
import random


class ResponseGenerator:
    def __init__(self, intents_path: str):
        self.templates: dict[str, list[str]] = {}
        self.emergency_templates: list[str] = []
        try:
            with open(intents_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            for item in data.get("intents", []):
                self.templates[item["intent"]] = list(item.get("responses", []))
            self.emergency_templates = list(data.get("emergency_responses", []))
        except Exception:
            self.templates = {}
            self.emergency_templates = []

    def generate(
        self,
        message: str,
        history: list[dict],
        intent: str,
        sentiment: str,
        emotion: str,
        risk_level: str,
        recommendations: list[str],
    ) -> str:
        if risk_level in {"high", "critical"} and self.emergency_templates:
            base = random.choice(self.emergency_templates)
            return base

        candidates = self.templates.get(intent) or self.templates.get("general") or []
        if not candidates:
            candidates = [
                "I hear you. What feels most difficult about this right now?",
                "Thanks for sharing that with me. Want a quick grounding exercise or a small plan?",
            ]
        base = random.choice(candidates)

        if recommendations:
            base = f"{base} If you want, you can try: {recommendations[0]}."
        return base

