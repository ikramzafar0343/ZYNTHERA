from __future__ import annotations

from app.ai.intent_classifier import IntentClassifier
from app.core.config import settings


def main() -> None:
    classifier = IntentClassifier(model_dir=settings.model_dir, intents_path=settings.intents_path)
    classifier.train()
    print("trained")


if __name__ == "__main__":
    main()

