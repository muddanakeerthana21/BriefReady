import re
from typing import Dict, List

from app.schemas.analysis import VagueTermItem
from app.utils.text_helpers import find_best_evidence, make_id


VAGUE_LEXICON: Dict[str, Dict[str, str]] = {
    "modern": {
        "reason": "Subjective aesthetic term without visual references, brand guidelines, or UI benchmarks.",
        "clarification": "Request 2-3 reference websites, brand color palette, typography, and layout preferences.",
        "severity": "medium",
    },
    "simple": {
        "reason": "'Simple' can mean minimal feature scope, minimal clicks, or basic visual styling.",
        "clarification": "Confirm which features are excluded from v1 vs. how minimal the UI should be.",
        "severity": "medium",
    },
    "user-friendly": {
        "reason": "Subjective usability expectation with no measurable UX flow, accessibility target, or persona.",
        "clarification": "Identify target user personas, accessibility standards (e.g. WCAG AA), and key user journeys.",
        "severity": "medium",
    },
    "easy to use": {
        "reason": "Lacks concrete usability criteria or user workflow expectations.",
        "clarification": "Clarify the core user tasks that must be completed in minimal steps and target user skill level.",
        "severity": "medium",
    },
    "fast": {
        "reason": "Performance expectation without target page load time, SLA, or expected concurrent traffic.",
        "clarification": "Define measurable targets (e.g. page load under 2s, Lighthouse score, expected concurrent users).",
        "severity": "medium",
    },
    "quickly": {
        "reason": "Ambiguous delivery timeframe; 'quickly' could mean 1 week, 1 month, or an urgent MVP.",
        "clarification": "Confirm an exact target launch date, milestone schedule, and whether phased MVP delivery is acceptable.",
        "severity": "high",
    },
    "asap": {
        "reason": "Urgency marker without a concrete calendar deadline or priority trade-off.",
        "clarification": "Specify the exact calendar deadline and which features can be deferred if needed.",
        "severity": "high",
    },
    "attractive": {
        "reason": "Subjective design expectation without visual direction or reference material.",
        "clarification": "Ask for brand assets, mood boards, or competitor examples the client likes.",
        "severity": "low",
    },
    "secure": {
        "reason": "Broad security term; does not specify authentication rules, compliance (PCI-DSS/GDPR), or audit needs.",
        "clarification": "Clarify required security controls (HTTPS, 2FA, RBAC, PCI compliance, data encryption, rate limits).",
        "severity": "high",
    },
    "advanced": {
        "reason": "Open-ended scope indicator that can expand expectations significantly.",
        "clarification": "List the exact capabilities expected rather than broad labels like 'advanced'.",
        "severity": "high",
    },
    "scalable": {
        "reason": "Architecture requirement without traffic volume, growth horizon, or infrastructure budget.",
        "clarification": "Estimate initial and 12-month user/order volume and hosting budget.",
        "severity": "medium",
    },
    "seamless": {
        "reason": "Vague integration or UX descriptor without concrete workflow details.",
        "clarification": "Define the exact handoff or automation steps expected between systems or screens.",
        "severity": "low",
    },
    "clean": {
        "reason": "Aesthetic preference without layout density or style references.",
        "clarification": "Share UI examples illustrating preferred layout density and visual style.",
        "severity": "low",
    },
    "robust": {
        "reason": "Non-specific reliability claim without uptime or error-recovery requirements.",
        "clarification": "Define uptime expectations, backup frequency, and error handling requirements.",
        "severity": "medium",
    },
    "etc": {
        "reason": "Open-ended list implies unstated features that create scope creep risk.",
        "clarification": "Ask the client to enumerate every remaining item instead of leaving an open-ended list.",
        "severity": "high",
    },
}


def detect_vague_terms(text: str, sentences: List[str]) -> List[VagueTermItem]:
    items: List[VagueTermItem] = []
    seen = set()

    for term, meta in VAGUE_LEXICON.items():
        pattern = rf"\b{re.escape(term)}\b"
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match and term not in seen:
            seen.add(term)
            matched_text = match.group(0)
            sentence = find_best_evidence(matched_text, sentences, text)
            items.append(
                VagueTermItem(
                    id=make_id("vague", term),
                    term=matched_text,
                    sentence=sentence,
                    reason=meta["reason"],
                    clarificationNeeded=meta["clarification"],
                    severity=meta["severity"],  # type: ignore[arg-type]
                )
            )
    return items
