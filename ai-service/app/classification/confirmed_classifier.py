from typing import Any, Dict, List

from app.schemas.analysis import RequirementItem
from app.utils.text_helpers import make_id


def classify_confirmed(signals: Dict[str, Any]) -> List[RequirementItem]:
    confirmed: List[RequirementItem] = []
    seen_titles = set()

    for feat in signals.get("features", []):
        title = feat["title"]
        if title.lower() in seen_titles:
            continue
        seen_titles.add(title.lower())
        confirmed.append(
            RequirementItem(
                id=make_id("req_c", title),
                title=title,
                description=feat["description"],
                category=feat["category"],
                status="confirmed",
                evidence=feat["evidence"],
                confidence=0.92,
                sourceType="explicit_client",
                reason="Directly stated in the client's message.",
                approved=True,
            )
        )

    for dl in signals.get("deadlines", {}).get("explicit", []):
        title = dl["title"]
        if title.lower() in seen_titles:
            continue
        seen_titles.add(title.lower())
        confirmed.append(
            RequirementItem(
                id=make_id("req_c", title),
                title=title,
                description=f"Explicit timeline constraint mentioned: {dl['phrase']}.",
                category="Timeline & Deadlines",
                status="confirmed",
                evidence=dl["evidence"],
                confidence=0.9,
                sourceType="explicit_client",
                reason="Explicit date or timeframe found in the message.",
                approved=True,
            )
        )

    for con in signals.get("constraints", []):
        title = con["title"]
        if title.lower() in seen_titles:
            continue
        seen_titles.add(title.lower())
        confirmed.append(
            RequirementItem(
                id=make_id("req_c", title),
                title=title,
                description=f"Explicit constraint noted in client message: {con['phrase']}.",
                category=con["category"],
                status="confirmed",
                evidence=con["evidence"],
                confidence=0.88,
                sourceType="explicit_client",
                reason="Explicitly specified constraint.",
                approved=True,
            )
        )

    for resp in signals.get("responsibilities", []):
        title = resp["title"]
        if title.lower() in seen_titles:
            continue
        seen_titles.add(title.lower())
        confirmed.append(
            RequirementItem(
                id=make_id("req_c", title),
                title=title,
                description=f"Responsibility or ownership reference: {resp['phrase']}.",
                category=resp["category"],
                status="confirmed",
                evidence=resp["evidence"],
                confidence=0.84,
                sourceType="explicit_client",
                reason="Directly referenced in the client request.",
                approved=True,
            )
        )

    return confirmed
