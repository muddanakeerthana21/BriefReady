from typing import Any, Dict, Tuple, List

from app.classification.confirmed_classifier import classify_confirmed
from app.classification.missing_detector import detect_missing_requirements
from app.classification.unclear_classifier import classify_unclear
from app.intelligence.evidence_matcher import verify_evidence_for_requirements
from app.schemas.analysis import RequirementItem, VagueTermItem


def classify_requirements(
    text: str,
    signals: Dict[str, Any],
    vague_terms: List[VagueTermItem],
) -> Tuple[List[RequirementItem], List[RequirementItem], List[RequirementItem]]:
    sentences = signals.get("sentences", [])
    confirmed = classify_confirmed(signals)
    confirmed = verify_evidence_for_requirements(confirmed, sentences, text)

    # Move any downgraded items out of confirmed into unclear
    still_confirmed = [r for r in confirmed if r.status == "confirmed"]
    downgraded = [r for r in confirmed if r.status != "confirmed"]

    unclear = classify_unclear(signals, vague_terms) + downgraded
    missing = detect_missing_requirements(text, signals)

    return still_confirmed, unclear, missing
