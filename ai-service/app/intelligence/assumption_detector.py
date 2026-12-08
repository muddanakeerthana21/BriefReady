from typing import Any, Dict, List

from app.schemas.analysis import AssumptionItem, RequirementItem
from app.utils.text_helpers import make_id


def detect_assumptions(
    signals: Dict[str, Any],
    confirmed: List[RequirementItem],
    missing: List[RequirementItem],
) -> List[AssumptionItem]:
    """
    Assumption Firewall: explicitly separates client statements from AI interpretations
    and common developer assumptions so nothing is silently treated as confirmed.
    """
    assumptions: List[AssumptionItem] = []

    # 1. Explicit client layer entries (safe, confirmed baseline)
    for req in confirmed[:4]:
        assumptions.append(
            AssumptionItem(
                id=make_id("asmp_exp", req.id),
                statement=f"Client explicitly requested: {req.title}",
                layer="explicit_client",
                riskIfWrong="Low risk — directly evidenced in client message.",
                requiresClientApproval=False,
                approved=True,
                evidence=req.evidence,
            )
        )

    feature_keys = {f["key"] for f in signals.get("features", [])}
    missing_titles = " ".join(m.title.lower() for m in missing)

    # 2. Common developer assumptions that must NOT be silently assumed
    if "customer_purchasing" in feature_keys and "payment gateway" in missing_titles:
        assumptions.append(
            AssumptionItem(
                id=make_id("asmp_dev", "stripe_assumption"),
                statement="Assuming online card payments via Stripe/PayPal rather than Cash on Delivery or bank transfer.",
                layer="developer_assumption",
                riskIfWrong="Implementing the wrong payment flow wastes backend checkout, webhook, and compliance work.",
                requiresClientApproval=True,
                approved=False,
                evidence="Inferred from 'purchase products' without a named gateway.",
            )
        )

    if "user_auth" in feature_keys:
        assumptions.append(
            AssumptionItem(
                id=make_id("asmp_ai", "email_password_auth"),
                statement="Interpreting 'user login' as email/password authentication with password reset (excluding social OAuth or SSO unless confirmed).",
                layer="ai_interpretation",
                riskIfWrong="Client may expect Google/Apple OAuth, magic links, or OTP login.",
                requiresClientApproval=True,
                approved=False,
                evidence="Inferred from mention of user login.",
            )
        )

    if "product_management" in feature_keys:
        assumptions.append(
            AssumptionItem(
                id=make_id("asmp_dev", "single_vendor_catalog"),
                statement="Assuming a single store admin manages products (single-vendor) rather than multi-vendor seller accounts.",
                layer="developer_assumption",
                riskIfWrong="Multi-vendor support requires seller onboarding, payouts, and split orders—dramatically changing architecture.",
                requiresClientApproval=True,
                approved=False,
                evidence="Inferred from 'product management'.",
            )
        )

    if "delivery" in missing_titles:
        assumptions.append(
            AssumptionItem(
                id=make_id("asmp_dev", "flat_rate_shipping"),
                statement="Assuming simple flat-rate shipping or digital fulfillment without live carrier rate APIs.",
                layer="developer_assumption",
                riskIfWrong="Live courier integration (UPS/FedEx/Shiprocket) adds external API dependencies and weight/dimension data models.",
                requiresClientApproval=True,
                approved=False,
                evidence="No shipping rules provided in request.",
            )
        )

    return assumptions
