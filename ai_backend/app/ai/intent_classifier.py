from __future__ import annotations

import json
import os
from dataclasses import dataclass

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline


@dataclass(frozen=True)
class IntentPrediction:
    intent: str
    confidence: float


class IntentClassifier:
    def __init__(self, model_dir: str, intents_path: str):
        self.model_dir = model_dir
        self.intents_path = intents_path
        self.model_path = os.path.join(self.model_dir, "intent_model.joblib")
        self.label_path = os.path.join(self.model_dir, "intent_labels.json")
        self.pipeline: Pipeline | None = None
        self.labels: list[str] = []
        self._load_or_train()

    def _load_or_train(self) -> None:
        if os.path.exists(self.model_path) and os.path.exists(self.label_path):
            self.pipeline = joblib.load(self.model_path)
            with open(self.label_path, "r", encoding="utf-8") as f:
                self.labels = json.load(f)
            return

        self.train()

    def train(self) -> None:
        os.makedirs(self.model_dir, exist_ok=True)
        with open(self.intents_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        X: list[str] = []
        y: list[str] = []
        intents = data.get("intents", [])
        for item in intents:
            label = item["intent"]
            for ex in item.get("examples", []):
                X.append(ex)
                y.append(label)

        self.labels = sorted(set(y))
        self.pipeline = Pipeline(
            steps=[
                ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=20000, lowercase=True)),
                ("clf", LogisticRegression(max_iter=2500, n_jobs=1)),
            ]
        )
        self.pipeline.fit(X, y)

        joblib.dump(self.pipeline, self.model_path)
        with open(self.label_path, "w", encoding="utf-8") as f:
            json.dump(self.labels, f)

    def predict(self, text: str) -> tuple[str, float]:
        if not self.pipeline:
            self.train()
        probs = self.pipeline.predict_proba([text])[0]
        idx = int(probs.argmax())
        label = self.pipeline.classes_[idx]
        conf = float(probs[idx])
        
        # Fallback for low confidence
        if conf < 0.20:
            return "neutral", conf
            
        return str(label), conf

