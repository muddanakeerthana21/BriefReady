import re
from typing import Any, Dict, List

from app.utils.text_helpers import find_best_evidence, make_id


EXPLICIT_DEADLINE_PATTERNS = [
    r"\b(?:by|before|until|due)\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b",
    r"\b(?:by|before|until|due)\s+\d{4}-\d{2}-\d{2}\b",
    r"\b(?:by|before|within|in)\s+\d+\s+(?:days?|weeks?|months?)\b",
    r"\bdeadline\s*(?:is|:)?\s*[^.,;\n]+",
    r"\blaunch(?:ing)?\s+(?:on|by)\s+[^.,;\n]+",
]

VAGUE_TIME_PATTERNS = [
    r"\bquickly\b",
    r"\basap\b",
    r"\bsoon\b",
    r"\burgent(?:ly)?\b",
    r"\bimmediately\b",
    r"\bfast\b",
    r"\bin no time\b",
    r"\bas fast as possible\b",
    r"\bas soon as possible\b",
]


def extract_deadlines(text: str, sentences: List[str]) -> Dict[str, Any]:
    explicit: List[Dict[str, Any]] = []
    vague: List[Dict[str, Any]] = []
    seen = set()

    for pat in EXPLICIT_DEADLINE_PATTERNS:
        for m in re.finditer(pat, text, flags=re.IGNORECASE):
            phrase = m.group(0).strip()
            if phrase.lower() not in seen:
                seen.add(phrase.lower())
                explicit.append(
                    {
                        "id": make_id("dl", phrase),
                        "title": f"Timeline / Deadline: {phrase}",
                        "phrase": phrase,
                        "evidence": find_best_evidence(phrase, sentences, text),
                        "status": "confirmed",
                    }
                )

    for pat in VAGUE_TIME_PATTERNS:
        for m in re.finditer(pat, text, flags=re.IGNORECASE):
            phrase = m.group(0).strip()
            if phrase.lower() not in seen:
                seen.add(phrase.lower())
                vague.append(
                    {
                        "id": make_id("vdl", phrase),
                        "title": f"Timeline expectation: '{phrase}'",
                        "phrase": phrase,
                        "evidence": find_best_evidence(phrase, sentences, text),
                        "status": "unclear",
                    }
                )

    return {"explicit": explicit, "vague": vague}
