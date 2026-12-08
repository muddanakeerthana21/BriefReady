from typing import List

from app.schemas.analysis import DefinitionOfDoneItem, RequirementItem
from app.utils.text_helpers import make_id


def generate_definition_of_done(
    confirmed: List[RequirementItem],
    missing: List[RequirementItem],
) -> List[DefinitionOfDoneItem]:
    dod_items: List[DefinitionOfDoneItem] = []

    for req in confirmed:
        title_l = req.title.lower()
        if "login" in title_l or "authentication" in title_l:
            criteria = "Users can register/log in with validated credentials, receive secure sessions, and unauthorized access to protected actions is blocked."
        elif "product management" in title_l:
            criteria = "Authorized operators can create, view, edit, and remove products, and updates reflect accurately on the storefront."
        elif "purchasing" in title_l:
            criteria = "Customers can select products, review order items, and submit a purchase flow (exact payment & shipping acceptance rules: To be confirmed)."
        elif "e-commerce" in title_l:
            criteria = "Responsive storefront loads reliably on desktop and mobile viewports with confirmed core shopping journeys verified."
        else:
            criteria = f"Implemented and verified against evidenced requirement: '{req.title}'. Exact sign-off metrics: To be confirmed."

        dod_items.append(
            DefinitionOfDoneItem(
                id=make_id("dod", req.id),
                requirementTitle=req.title,
                criteria=criteria,
                status="confirmed",
                evidence=req.evidence,
            )
        )

    for miss in missing:
        dod_items.append(
            DefinitionOfDoneItem(
                id=make_id("dod_tbc", miss.id),
                requirementTitle=miss.title,
                criteria="To be confirmed — acceptance criteria cannot be finalized until the client provides details.",
                status="to_be_confirmed",
                evidence="Missing from original request",
            )
        )

    return dod_items
