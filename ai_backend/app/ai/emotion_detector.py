from __future__ import annotations

import json


class EmotionDetector:
    def __init__(self, intents_path: str):
        self.keywords = {
            "sadness": ["sad", "down", "cry", "hopeless", "empty", "tired"],
            "fear": ["anxious", "anxiety", "scared", "afraid", "panic", "worry"],
            "anger": ["angry", "furious", "mad", "irritated", "hate"],
            "joy": ["happy", "great", "excited", "grateful", "joy"],
            "hopelessness": ["no way", "pointless", "can't go on", "nothing matters"],
            "guilt": ["guilty", "my fault", "blame myself", "ashamed"],
            "loneliness": ["lonely", "alone", "no one", "isolated"],
            "calm": ["calm", "relaxed", "peaceful", "okay"],
        }
        self._load_extra(intents_path)

    def _load_extra(self, intents_path: str) -> None:
        try:
            with open(intents_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            extras = data.get("emotion_keywords", {})
            for k, v in extras.items():
                if k in self.keywords and isinstance(v, list):
                    self.keywords[k] = list(dict.fromkeys(self.keywords[k] + [str(x) for x in v]))
        except Exception:
            return

    def detect(self, text: str) -> tuple[str, float]:
        t = text.lower()
        scores = {k: 0 for k in self.keywords}
        for emotion, words in self.keywords.items():
            for w in words:
                if w in t:
                    scores[emotion] += 1
        best = max(scores.items(), key=lambda x: x[1])
        if best[1] == 0:
            return "calm", 0.5
        total = sum(scores.values()) or 1
        return best[0], float(round(min(1.0, best[1] / total + 0.4), 2))

