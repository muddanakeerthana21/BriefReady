from typing import List
from app.schemas.analysis import RequirementItem
from app.utils.text_helpers import find_best_evidence


def verify_evidence_for_requirements(
    items: List[RequirementItem],
    sentences: List[str],
    full_text: str,
) -> List[RequirementItem]:
    """
    Ensure every Confirmed requirement has verifiable evidence in the original text.
    If a confirmed item has no real textual support, downgrade it to 'unclear'
    and mark sourceType as 'ai_interpretation' so assumptions never pass as confirmed.
    """
    verified: List[RequirementItem] = []
    full_lower = full_text.lower()

    for item in items:
        if item.status == "confirmed":
            ev = (item.evidence or "").strip()
            has_direct_match = bool(ev and (ev.lower() in full_lower or any(ev.lower() in s.lower() for s in sentences)))
            if not has_direct_match:
                best = find_best_evidence(item.title, sentences, full_text)
                title_tokens = [t for t in item.title.lower().split() if len(t) > 3]
                overlap = sum(1 for t in title_tokens if t in full_lower)
                if overlap >= 1 and best:
                    item.evidence = best
                else:
                    item.status = "unclear"
                    item.sourceType = "ai_interpretation"
                    item.reason = "No direct phrase evidence found in original message; downgraded from confirmed."
                    item.confidence = min(item.confidence, 0.55)
        verified.append(item)

    return verified
