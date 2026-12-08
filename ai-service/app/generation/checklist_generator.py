from typing import Any, Dict, List

from app.schemas.analysis import DeliverableItem, RequirementItem
from app.utils.text_helpers import make_id


def generate_deliverables_checklist(
    signals: Dict[str, Any],
    missing: List[RequirementItem],
) -> List[DeliverableItem]:
    deliverables: List[DeliverableItem] = []

    for feat in signals.get("features", []):
        deliverables.append(
            DeliverableItem(
                id=make_id("deliv", feat["key"]),
                name=feat["title"],
                type=feat.get("deliverableType", "feature"),
                evidence=feat["evidence"],
                status="confirmed",
                checklistSteps=feat.get("checklist", []),
            )
        )

    for dl in signals.get("deadlines", {}).get("explicit", []):
        deliverables.append(
            DeliverableItem(
                id=make_id("deliv", dl["id"]),
                name=dl["title"],
                type="deadline",
                evidence=dl["evidence"],
                status="confirmed",
                checklistSteps=["Confirm milestone schedule", "Verify launch readiness"],
            )
        )

    for con in signals.get("constraints", []):
        deliverables.append(
            DeliverableItem(
                id=make_id("deliv", con["id"]),
                name=con["title"],
                type="constraint",
                evidence=con["evidence"],
                status="confirmed",
                checklistSteps=["Validate constraint during architecture & QA"],
            )
        )

    for miss in missing:
        if any(k in miss.title.lower() for k in ["pages", "payment", "delivery", "acceptance", "hosting"]):
            deliverables.append(
                DeliverableItem(
                    id=make_id("deliv_tbc", miss.id),
                    name=f"{miss.title} (To be confirmed)",
                    type="deliverable",
                    evidence="Not stated in original request",
                    status="to_be_confirmed",
                    checklistSteps=["Clarify requirement with client before build"],
                )
            )

    return deliverables
