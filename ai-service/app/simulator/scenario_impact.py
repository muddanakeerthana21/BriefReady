from typing import Any, Dict, List


def evaluate_scenario_impact(
    changed_decision: str,
    requirements: List[Dict[str, Any]],
    dependencies: List[Dict[str, Any]],
    project_domain: str = "general_web",
) -> Dict[str, Any]:
    decision_l = changed_decision.lower()

    affected_reqs: List[str] = []
    new_deps: List[str] = []
    additional_tasks: List[str] = []
    testing_impact: List[str] = []
    potential_risks: List[str] = []
    rules_used: List[str] = []
    scope_delta = "Neutral"
    complexity_level = "Medium"

    # Match relevant existing requirements
    for req in requirements:
        title = req.get("title", "")
        cat = req.get("category", "")
        if any(tok in (title + " " + cat).lower() for tok in decision_l.split() if len(tok) > 3):
            affected_reqs.append(title)

    # Rule-based scenario branches anchored to real project concepts
    if any(k in decision_l for k in ["online payment", "stripe", "paypal", "razorpay", "card", "both payment"]):
        rules_used.append("Checkout & Payment Gateway Dependency Rule")
        affected_reqs.extend([
            "Customer purchasing capability",
            "Payment gateway details",
            "Transaction Validation & Order Confirmation",
        ])
        new_deps.extend([
            "Payment Gateway SDK & Merchant Account -> Checkout API",
            "Payment Webhook Endpoint -> Order Status Validation",
            "SSL/TLS & PCI Scope Review -> Production Checkout",
        ])
        additional_tasks.extend([
            "Integrate payment provider SDK and server-side payment intent endpoint",
            "Implement webhook signature verification and idempotency handling",
            "Add payment failure, retry, and refund state transitions",
        ])
        testing_impact.extend([
            "Sandbox card testing (approved, declined, 3DS challenge, webhook timeout)",
            "Verify order status only flips to Paid after verified webhook/callback",
        ])
        potential_risks.extend([
            "Delay if client merchant/API credentials are not provisioned before integration",
            "Edge-case mismatch between client redirect and asynchronous webhook confirmation",
        ])
        scope_delta = "Increases backend & QA scope"
        complexity_level = "High"

    if any(k in decision_l for k in ["cash on delivery", "cod", "offline payment", "both payment"]):
        rules_used.append("Cash-on-Delivery Fulfillment Rule")
        affected_reqs.extend([
            "Customer purchasing capability",
            "Delivery and shipping arrangements",
        ])
        new_deps.extend([
            "Delivery Serviceability Rules -> COD Eligibility at Checkout",
            "Courier Settlement Workflow -> Order Reconciliation",
        ])
        additional_tasks.extend([
            "Add COD payment option & order confirmation without online charge",
            "Implement courier/admin status update for cash collection & failed delivery",
            "Add optional phone/OTP or address verification step to limit fake COD orders",
        ])
        testing_impact.extend([
            "Verify COD order placement, cancellation, and manual payment-collected transition",
        ])
        potential_risks.extend([
            "Higher return/cancellation risk without phone or address verification",
            "Manual reconciliation overhead for store operators",
        ])
        if "both" in decision_l:
            scope_delta = "Highest scope: supports dual checkout & reconciliation paths"
            complexity_level = "High"
        else:
            scope_delta = "Lower gateway integration complexity; higher operational fulfillment checks"
            complexity_level = "Medium"

    if any(k in decision_l for k in ["oauth", "google login", "sso", "social login", "2fa"]):
        rules_used.append("Authentication Expansion Rule")
        affected_reqs.append("User login and authentication")
        new_deps.append("External Identity Provider Keys -> Auth Callback & Account Linking")
        additional_tasks.extend([
            "Configure OAuth/SSO provider credentials and callback routes",
            "Handle account merging when email already exists",
        ])
        testing_impact.append("Test OAuth consent cancellation, token expiry, and account linking")
        potential_risks.append("Delayed launch if client Google/Apple developer accounts are unverified")
        scope_delta = "Moderate auth expansion"

    if any(k in decision_l for k in ["mvp", "phase 1", "defer", "minimal"]):
        rules_used.append("MVP Scope Reduction Rule")
        additional_tasks.append("Document deferred Phase 2 backlog items and freeze Phase 1 deliverables")
        testing_impact.append("Focused QA test suite restricted to confirmed Phase 1 user journeys")
        potential_risks.append("Stakeholder alignment required so deferred items are not expected at Phase 1 launch")
        scope_delta = "Reduces initial delivery risk"
        complexity_level = "Low-Medium"

    if not rules_used:
        rules_used.append("General Dependency Ripple Rule")
        affected_reqs = affected_reqs or [r.get("title", "Core Deliverable") for r in requirements[:3]]
        new_deps.append(f"Decision '{changed_decision}' -> Affected Requirement Review & Sign-off")
        additional_tasks.extend([
            f"Update technical specification for: {changed_decision}",
            "Review downstream dependencies and acceptance criteria with client",
        ])
        testing_impact.append(f"Add regression and acceptance test cases covering: {changed_decision}")
        potential_risks.append("Downstream rework if dependent requirements remain unconfirmed")

    # Deduplicate cleanly while preserving order
    return {
        "affectedRequirements": list(dict.fromkeys(affected_reqs)),
        "newDependencies": list(dict.fromkeys(new_deps)),
        "additionalTasks": list(dict.fromkeys(additional_tasks)),
        "testingImpact": list(dict.fromkeys(testing_impact)),
        "potentialRisks": list(dict.fromkeys(potential_risks)),
        "basedOnRules": rules_used,
        "scopeComparison": {
            "scopeDelta": scope_delta,
            "complexityLevel": complexity_level,
            "affectedCount": len(set(affected_reqs)),
            "newDependencyCount": len(set(new_deps)),
            "note": "Exact cost and hour/day delivery estimates are intentionally omitted until baseline velocity and missing requirements are confirmed.",
        },
    }
