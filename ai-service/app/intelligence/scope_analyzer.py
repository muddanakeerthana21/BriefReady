import re
from typing import Any, Dict, List

from app.schemas.analysis import ScopeAlertItem
from app.utils.text_helpers import find_best_evidence, make_id


EXPANSION_MARKERS = [
    (
        "and_also_addons",
        r"\b(?:also|plus|additionally|as well as|and maybe|eventually|in the future|phase 2)\b[^.,;\n]*",
        "Additional or secondary expectation layered onto the primary request.",
        ["Core deliverables", "Project timeline", "QA scope"],
        "medium",
    ),
    (
        "open_ended_etc",
        r"\b(?:etc\.?|and more|and everything else|similar features)\b",
        "Open-ended phrase leaves scope boundaries undefined and invites post-start additions.",
        ["Feature list", "Acceptance criteria", "Definition of Done"],
        "high",
    ),
    (
        "multi_platform_expansion",
        r"\b(?:also.*mobile app|ios and android|both web and mobile|multi[- ]language|multi[- ]currency)\b",
        "Cross-platform or localization expectation substantially expands architecture and testing effort.",
        ["Frontend client(s)", "API design", "Localization / QA"],
        "high",
    ),
    (
        "broad_adjective_scope",
        r"\b(?:full[- ]featured|complete solution|all[- ]in[- ]one|end[- ]to[- ]end)\b",
        "Broad umbrella phrase implies undocumented sub-features.",
        ["All module deliverables", "Milestone sign-off"],
        "medium",
    ),
]


def analyze_scope_creep(text: str, sentences: List[str], signals: Dict[str, Any]) -> List[ScopeAlertItem]:
    alerts: List[ScopeAlertItem] = []
    primary_scope = ", ".join(f["title"] for f in signals.get("features", [])[:4]) or "Core requested application"

    for key, pattern, description, affected, severity in EXPANSION_MARKERS:
        m = re.search(pattern, text, flags=re.IGNORECASE)
        if m:
            phrase = m.group(0).strip()
            alerts.append(
                ScopeAlertItem(
                    id=make_id("scope", f"{key}_{phrase}"),
                    originalScope=primary_scope,
                    expandedExpectation=f"{description} Detected phrase: '{phrase}'.",
                    affectedDeliverables=affected,
                    requiresClientApproval=True,
                    severity=severity,  # type: ignore[arg-type]
                    evidence=find_best_evidence(phrase, sentences, text),
                )
            )

    return alerts
