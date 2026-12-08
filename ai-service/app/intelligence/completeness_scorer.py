from typing import Dict, List

from app.schemas.analysis import CategoryScore, CompletenessBreakdown, RequirementItem


CATEGORY_WEIGHTS: Dict[str, int] = {
    "Core Platform": 15,
    "Authentication & Users": 12,
    "Catalog & Inventory": 12,
    "Checkout & Payments": 15,
    "Content & Pages": 12,
    "Logistics & Fulfillment": 10,
    "Timeline & Deadlines": 10,
    "Responsibilities & Ownership": 7,
    "Acceptance & QA": 7,
}


def compute_completeness(
    confirmed: List[RequirementItem],
    unclear: List[RequirementItem],
    missing: List[RequirementItem],
) -> CompletenessBreakdown:
    # Map each weighted category to best observed status
    cat_status: Dict[str, str] = {}
    cat_details: Dict[str, str] = {}

    for item in confirmed:
        c = item.category
        if c in CATEGORY_WEIGHTS:
            cat_status[c] = "confirmed"
            cat_details[c] = f"Evidenced: {item.title}"

    for item in unclear:
        c = item.category
        if c in CATEGORY_WEIGHTS and cat_status.get(c) != "confirmed":
            cat_status[c] = "unclear"
            cat_details[c] = item.title
        elif c in CATEGORY_WEIGHTS and cat_status.get(c) == "confirmed":
            # Partially unclear in same category (e.g. Checkout has purchasing confirmed but gateway unclear)
            cat_status[c] = "unclear"
            cat_details[c] = f"Partially specified, but: {item.title}"

    for item in missing:
        c = item.category
        if c in CATEGORY_WEIGHTS and c not in cat_status:
            cat_status[c] = "missing"
            cat_details[c] = item.title

    covered: List[str] = []
    unclear_cats: List[str] = []
    missing_cats: List[str] = []
    details_list: List[CategoryScore] = []

    total_weight = 0
    total_earned = 0

    for category, weight in CATEGORY_WEIGHTS.items():
        status = cat_status.get(category)
        if not status:
            # Skip non-applicable ecommerce categories if neither confirmed nor flagged missing
            if category in {"Catalog & Inventory", "Checkout & Payments", "Logistics & Fulfillment"} and not any(
                r.category == category for r in (confirmed + unclear + missing)
            ):
                continue
            status = "missing"
            cat_details[category] = "Not specified in client request."

        total_weight += weight
        if status == "confirmed":
            earned = weight
            covered.append(category)
        elif status == "unclear":
            earned = int(round(weight * 0.45))
            unclear_cats.append(category)
        else:
            earned = 0
            missing_cats.append(category)

        total_earned += earned
        details_list.append(
            CategoryScore(
                category=category,
                status=status,  # type: ignore[arg-type]
                weight=weight,
                earned=earned,
                details=cat_details.get(category, ""),
            )
        )

    score = int(round((total_earned / total_weight) * 100)) if total_weight > 0 else 0

    next_steps: List[str] = []
    for c in missing_cats[:3]:
        next_steps.append(f"Clarify missing category: {c}")
    for c in unclear_cats[:2]:
        next_steps.append(f"Resolve ambiguity in: {c}")

    return CompletenessBreakdown(
        score=score,
        maxScore=100,
        coveredCategories=covered,
        unclearCategories=unclear_cats,
        missingCategories=missing_cats,
        categoryDetails=details_list,
        nextSteps=next_steps,
        methodology=(
            "Calculated from weighted requirement categories: Confirmed categories earn 100% of category weight, "
            "Unclear/partial categories earn 45%, and Missing categories earn 0%, normalized to 100."
        ),
    )
