import re
from typing import Any, Dict, List

from app.utils.text_helpers import find_best_evidence, make_id


RESPONSIBILITY_PATTERNS = [
    ("Client responsibility", r"\b(?:client|we|our team)\s+(?:will|shall|can|should)?\s*(?:provide|supply|send|write|upload|handle|manage|host)\s+[^.,;\n]+"),
    ("Developer responsibility", r"\b(?:developer|agency|freelancer|you)\s+(?:will|shall|must|should)?\s*(?:provide|build|host|deploy|design|write|maintain|setup|set up)\s+[^.,;\n]+"),
    ("Hosting / Deployment mention", r"\b(?:deploy(?:ment)?|hosting|aws|vercel|netlify|heroku|digitalocean|domain|cpanel)\b"),
    ("Content / Assets mention", r"\b(?:copywriting|product images|photos|branding|logo|content creation)\b"),
]


def extract_responsibilities(text: str, sentences: List[str]) -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []
    seen = set()

    for label, pattern in RESPONSIBILITY_PATTERNS:
        for m in re.finditer(pattern, text, flags=re.IGNORECASE):
            phrase = m.group(0).strip()
            key = phrase.lower()
            if key not in seen:
                seen.add(key)
                items.append(
                    {
                        "id": make_id("resp", key),
                        "title": f"{label}: {phrase}",
                        "category": "Responsibilities & Ownership",
                        "phrase": phrase,
                        "evidence": find_best_evidence(phrase, sentences, text),
                    }
                )
    return items
