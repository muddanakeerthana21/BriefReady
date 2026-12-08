import re
from typing import List

from app.schemas.analysis import ContradictionItem
from app.utils.text_helpers import find_best_evidence, make_id


CONTRADICTION_RULES = [
    {
        "key": "auth_vs_public",
        "patternA": r"\b(?:only to registered users|registered users only|must log ?in|only logged[- ]in users|require login for all)\b",
        "patternB": r"\b(?:without logging in|without login|publicly accessible|browse all pages|guest access to everything|no account required)\b",
        "explanation": "One statement restricts access strictly to registered/authenticated users, while another allows full browsing or access without logging in.",
        "question": "Which pages or features should be publicly accessible vs. restricted to logged-in users?",
        "severity": "high",
    },
    {
        "key": "speed_vs_complex_scope",
        "patternA": r"\b(?:quickly|asap|few days|this week|minimal|mvp|simple)\b",
        "patternB": r"\b(?:enterprise|ai[- ]powered|multi[- ]vendor|custom erp|complex workflow|all features)\b",
        "explanation": "Urgent/minimal timeline or simplicity expectations conflict with high-complexity enterprise or multi-module scope.",
        "question": "Which features are essential for the initial rapid launch vs. deferred to a later phase?",
        "severity": "high",
    },
    {
        "key": "fixed_budget_vs_unlimited_scope",
        "patternA": r"\b(?:small budget|low cost|tight budget|cheap|under \$\d{2,3})\b",
        "patternB": r"\b(?:custom design|mobile apps? for ios and android|real[- ]time|advanced analytics|multi[- ]language)\b",
        "explanation": "Constrained budget expectation conflicts with multi-platform or custom feature scope.",
        "question": "What is the approved budget ceiling and which features can be prioritized first?",
        "severity": "medium",
    },
    {
        "key": "no_payment_vs_purchase",
        "patternA": r"\b(?:no online payment|free|no checkout|offline only)\b",
        "patternB": r"\b(?:purchase products|online payment|stripe|paypal|credit card checkout)\b",
        "explanation": "Online purchasing or payment processing conflicts with statements indicating free or offline-only flows.",
        "question": "Should customers complete financial transactions online or only submit inquiries/offline orders?",
        "severity": "high",
    },
]


def detect_contradictions(text: str, sentences: List[str]) -> List[ContradictionItem]:
    contradictions: List[ContradictionItem] = []

    for rule in CONTRADICTION_RULES:
        m_a = re.search(rule["patternA"], text, flags=re.IGNORECASE)
        m_b = re.search(rule["patternB"], text, flags=re.IGNORECASE)
        if m_a and m_b:
            stmt_a = find_best_evidence(m_a.group(0), sentences, text)
            stmt_b = find_best_evidence(m_b.group(0), sentences, text)
            contradictions.append(
                ContradictionItem(
                    id=make_id("contra", rule["key"]),
                    statementA=stmt_a,
                    statementB=stmt_b,
                    explanation=rule["explanation"],
                    severity=rule["severity"],  # type: ignore[arg-type]
                    resolutionQuestion=rule["question"],
                    resolved=False,
                )
            )
    return contradictions
