import re
from typing import Any, Dict, List

from app.utils.text_helpers import find_best_evidence, make_id


CONSTRAINT_PATTERNS = [
    ("Budget constraint", r"(?:\$|usd|eur|gbp|inr|rs\.?)\s?\d[\d,]*(?:\.\d+)?(?:\s*[kKmM])?|\bbudget\s*(?:is|of|:)?\s*[^.,;\n]+"),
    ("Platform / Device constraint", r"\b(?:mobile[- ]first|desktop only|ios|android|web[- ]only|cross[- ]platform|responsive)\b"),
    ("Access / Role constraint", r"\b(?:only to registered users|logged[- ]in users only|admin only|role[- ]based|rbac|public access|without logging in)\b"),
    ("Tech stack constraint", r"\b(?:react|next\.?js|node\.?js|python|django|fastapi|mongodb|postgres(?:ql)?|mysql|wordpress|shopify)\b"),
    ("Security / Compliance constraint", r"\b(?:gdpr|hipaa|pci[- ]dss|ssl|2fa|two[- ]factor|sso|oauth|encrypted)\b"),
    ("Performance constraint", r"\b(?:under \d+\s*(?:ms|seconds?)|99\.9%\s*uptime|\d+\s+concurrent users)\b"),
]


def extract_constraints(text: str, sentences: List[str]) -> List[Dict[str, Any]]:
    constraints: List[Dict[str, Any]] = []
    seen = set()

    for label, pattern in CONSTRAINT_PATTERNS:
        for m in re.finditer(pattern, text, flags=re.IGNORECASE):
            phrase = m.group(0).strip()
            key = f"{label}:{phrase.lower()}"
            if key not in seen:
                seen.add(key)
                constraints.append(
                    {
                        "id": make_id("con", key),
                        "title": f"{label}: {phrase}",
                        "category": "Constraints & Non-Functional",
                        "phrase": phrase,
                        "evidence": find_best_evidence(phrase, sentences, text),
                    }
                )
    return constraints
