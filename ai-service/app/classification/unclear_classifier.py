from typing import Any, Dict, List

from app.schemas.analysis import RequirementItem, VagueTermItem
from app.utils.text_helpers import make_id


def classify_unclear(
    signals: Dict[str, Any],
    vague_terms: List[VagueTermItem],
) -> List[RequirementItem]:
    unclear: List[RequirementItem] = []
    seen = set()

    for vt in vague_terms:
        key = vt.term.lower()
        if key in seen:
            continue
        seen.add(key)
        category = "Timeline & Deadlines" if key in {"quickly", "asap", "soon", "urgent", "urgently", "immediately"} else "Design & Quality Expectations"
        if key in {"fast", "scalable", "robust"}:
            category = "Performance & Architecture"
        elif key in {"secure"}:
            category = "Security & Compliance"

        unclear.append(
            RequirementItem(
                id=make_id("req_u", key),
                title=f"Unclear expectation: '{vt.term}'",
                description=f"{vt.reason} Clarification needed: {vt.clarificationNeeded}",
                category=category,
                status="unclear",
                evidence=vt.sentence,
                confidence=0.85,
                sourceType="explicit_client",
                reason=vt.reason,
                approved=False,
            )
        )

    # If user mentioned purchasing / checkout without naming a payment method, flag payment method details as unclear too
    feature_keys = {f["key"] for f in signals.get("features", [])}
    if "customer_purchasing" in feature_keys and "payment_gateway" not in feature_keys:
        purch_feat = next(f for f in signals["features"] if f["key"] == "customer_purchasing")
        unclear.append(
            RequirementItem(
                id=make_id("req_u", "purchasing_method_details"),
                title="Purchase mechanism lacks payment method specification",
                description="Purchasing capability is requested, but whether payments are online (Stripe/PayPal/Razorpay), invoice, or cash on delivery is unspecified.",
                category="Checkout & Payments",
                status="unclear",
                evidence=purch_feat["evidence"],
                confidence=0.9,
                sourceType="ai_interpretation",
                reason="Purchasing mentioned without concrete payment method.",
                approved=False,
            )
        )

    return unclear
