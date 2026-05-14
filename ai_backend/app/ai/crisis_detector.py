from __future__ import annotations

import re


class CrisisDetector:
    _critical = [
        re.compile(r"\b(i\s*want\s*to\s*die)\b", re.I),
        re.compile(r"\b(kill\s*myself)\b", re.I),
        re.compile(r"\b(end\s*my\s*life)\b", re.I),
        re.compile(r"\b(no\s*reason\s*to\s*live)\b", re.I),
        re.compile(r"\b(suicidal)\b", re.I),
    ]
    _high = [
        re.compile(r"\b(self\s*harm)\b", re.I),
        re.compile(r"\b(hurt\s*myself)\b", re.I),
        re.compile(r"\b(overdose)\b", re.I),
    ]
    _medium = [
        re.compile(r"\b(i\s*can't\s*go\s*on)\b", re.I),
        re.compile(r"\b(i\s*give\s*up)\b", re.I),
        re.compile(r"\b(worthless)\b", re.I),
    ]

    def assess(self, text: str) -> str:
        t = text or ""
        if any(p.search(t) for p in self._critical):
            return "critical"
        if any(p.search(t) for p in self._high):
            return "high"
        if any(p.search(t) for p in self._medium):
            return "medium"
        return "low"

