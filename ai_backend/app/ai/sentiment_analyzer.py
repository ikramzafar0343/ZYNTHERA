from __future__ import annotations

from dataclasses import dataclass
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer


@dataclass(frozen=True)
class SentimentResult:
    label: str
    confidence: float


class SentimentAnalyzer:
    def __init__(self) -> None:
        self._analyzer = SentimentIntensityAnalyzer()

    def analyze(self, text: str) -> tuple[str, float]:
        scores = self._analyzer.polarity_scores(text)
        compound = float(scores.get("compound", 0.0))
        label = "neutral"
        if compound >= 0.35:
            label = "positive"
        elif compound <= -0.35:
            label = "negative"
        if compound <= -0.7:
            label = "severe_negative"
        conf = min(1.0, abs(compound))
        return label, float(round(max(conf, 0.4), 2))

