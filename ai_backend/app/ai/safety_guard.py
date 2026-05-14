from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class GuardedResponse:
    response: str
    requires_professional_help: bool
    emergency_resources: list[str]


class SafetyGuard:
    def apply(self, response: str, risk_level: str, intent: str) -> GuardedResponse:
        emergency_resources: list[str] = []
        requires_help = False

        if risk_level in {"high", "critical"} or intent in {"emergency", "suicidal_thoughts"}:
            requires_help = True
            emergency_resources = [
                "If you are in immediate danger, call your local emergency number now.",
                "If you can, contact a trusted person and stay with them.",
                "If you’re in the US: Call or text 988 (Suicide & Crisis Lifeline).",
            ]
            safe = (
                "I’m really sorry you’re going through this, and I’m glad you told me. "
                "I can’t help with anything that could harm you, but you deserve support right now. "
                "Please reach out to emergency services or a trusted person immediately."
            )
            return GuardedResponse(response=safe, requires_professional_help=True, emergency_resources=emergency_resources)

        return GuardedResponse(response=response, requires_professional_help=requires_help, emergency_resources=emergency_resources)

