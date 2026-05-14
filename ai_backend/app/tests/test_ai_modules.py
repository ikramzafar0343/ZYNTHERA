import os
import sys
import pytest

# Add the project root to sys.path
sys.path.append(os.path.join(os.getcwd(), "ai_backend"))

from app.ai.intent_classifier import IntentClassifier
from app.ai.sentiment_analyzer import SentimentAnalyzer
from app.ai.emotion_detector import EmotionDetector
from app.ai.crisis_detector import CrisisDetector

@pytest.fixture
def intents_path():
    return "ai_backend/app/ai/training/intents.json"

@pytest.fixture
def model_dir():
    return "ai_backend/app/ai/training/artifacts"

def test_intent_classifier(model_dir, intents_path):
    classifier = IntentClassifier(model_dir=model_dir, intents_path=intents_path)
    intent, conf = classifier.predict("hi")
    assert intent == "greeting"
    assert conf > 0

def test_sentiment_analyzer():
    analyzer = SentimentAnalyzer()
    label, score = analyzer.analyze("i am so happy")
    assert label == "positive"
    assert score > 0

def test_emotion_detector(intents_path):
    detector = EmotionDetector(intents_path=intents_path)
    label, score = detector.detect("i feel so lonely")
    assert label == "loneliness"
    assert score > 0

def test_crisis_detector():
    detector = CrisisDetector()
    level = detector.assess("i want to kill myself")
    assert level == "critical"
    
    level = detector.assess("i feel okay")
    assert level == "low"
