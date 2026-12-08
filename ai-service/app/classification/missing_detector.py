import re
from typing import Any, Dict, List

from app.schemas.analysis import RequirementItem
from app.utils.text_helpers import make_id


DOMAIN_REQUIREMENT_CHECKS: Dict[str, List[Dict[str, Any]]] = {
    "ecommerce": [
        {
            "key": "exact_pages",
            "title": "Exact website pages and sitemap",
            "category": "Content & Pages",
            "description": "Specific pages (Home, Shop/Catalog, Product Detail, Cart, Checkout, Account, Orders, Legal/FAQ) are not listed.",
            "patterns": [r"\bhome\s*page\b", r"\bproduct\s*detail\b", r"\babout\s*page\b", r"\bcontact\s*page\b", r"\bsitemap\b", r"\bpages?\s*(?:include|are|:)\b"],
        },
        {
            "key": "payment_gateway",
            "title": "Payment gateway details",
            "category": "Checkout & Payments",
            "description": "Supported payment providers (e.g., Stripe, PayPal, Razorpay), currencies, tax calculation, and refund rules are missing.",
            "patterns": [r"\bstripe\b", r"\bpaypal\b", r"\brazorpay\b", r"\bpayment gateway\b", r"\bcash on delivery\b", r"\bcheckout provider\b"],
        },
        {
            "key": "delivery_arrangements",
            "title": "Delivery and shipping arrangements",
            "category": "Logistics & Fulfillment",
            "description": "Shipping zones, courier integrations, shipping fee rules, and order tracking expectations are not specified.",
            "patterns": [r"\bshipping\b", r"\bdelivery\b", r"\bfreight\b", r"\bcourier\b", r"\bfulfillment\b", r"\btracking\b"],
        },
        {
            "key": "deadline",
            "title": "Concrete project deadline and milestones",
            "category": "Timeline & Deadlines",
            "description": "No target launch date, delivery milestone schedule, or review cadence is defined.",
            "patterns": [r"\b\d{4}-\d{2}-\d{2}\b", r"\bwithin\s+\d+\s+(?:days?|weeks?|months?)\b", r"\bdeadline\s*(?:is|:)\s*\w+"],
        },
        {
            "key": "content_responsibilities",
            "title": "Content and product data responsibilities",
            "category": "Responsibilities & Ownership",
            "description": "Who provides product copy, product photography, initial catalog import, and legal policies is unspecified.",
            "patterns": [r"\bproduct images\b", r"\bcopywriting\b", r"\bclient will provide\b", r"\bcontent\b", r"\bupload products\b"],
        },
        {
            "key": "acceptance_criteria",
            "title": "Acceptance criteria and definition of completion",
            "category": "Acceptance & QA",
            "description": "No objective criteria define how features will be tested, reviewed, and signed off as complete.",
            "patterns": [r"\bacceptance criteria\b", r"\bsign[- ]?off\b", r"\bdefinition of done\b", r"\bu?a?t\b"],
        },
        {
            "key": "hosting_deployment",
            "title": "Hosting, domain, and deployment ownership",
            "category": "Infrastructure & Launch",
            "description": "Target hosting environment, domain ownership, SSL setup, and post-launch maintenance expectations are missing.",
            "patterns": [r"\bhosting\b", r"\baws\b", r"\bvercel\b", r"\bdomain\b", r"\bdeploy\b"],
        },
    ],
    "general_web": [
        {
            "key": "exact_pages",
            "title": "Exact pages and navigation structure",
            "category": "Content & Pages",
            "description": "The required screens, pages, and navigation hierarchy are not explicitly defined.",
            "patterns": [r"\bhome\s*page\b", r"\bdashboard\s*page\b", r"\bpages?\s*(?:include|are|:)\b", r"\bsitemap\b"],
        },
        {
            "key": "user_roles",
            "title": "User roles and permissions",
            "category": "Authentication & Users",
            "description": "Different user types (admin, staff, customer, guest) and their exact access permissions are missing.",
            "patterns": [r"\brole\b", r"\bpermissions?\b", r"\brbac\b", r"\badmin\b"],
        },
        {
            "key": "deadline",
            "title": "Concrete project deadline and milestones",
            "category": "Timeline & Deadlines",
            "description": "No concrete delivery date or milestone schedule is specified.",
            "patterns": [r"\b\d{4}-\d{2}-\d{2}\b", r"\bwithin\s+\d+\s+(?:days?|weeks?|months?)\b", r"\bdeadline\s*(?:is|:)\s*\w+"],
        },
        {
            "key": "content_responsibilities",
            "title": "Content and asset responsibilities",
            "category": "Responsibilities & Ownership",
            "description": "Ownership for copy, media assets, branding, and initial data setup is not specified.",
            "patterns": [r"\bcopywriting\b", r"\bbranding\b", r"\bclient will provide\b", r"\bassets\b"],
        },
        {
            "key": "acceptance_criteria",
            "title": "Acceptance criteria and definition of completion",
            "category": "Acceptance & QA",
            "description": "Testing expectations, browser/device matrix, and final sign-off criteria are missing.",
            "patterns": [r"\bacceptance criteria\b", r"\bsign[- ]?off\b", r"\bdefinition of done\b", r"\btesting\b"],
        },
        {
            "key": "hosting_deployment",
            "title": "Hosting and deployment responsibilities",
            "category": "Infrastructure & Launch",
            "description": "Where the system will be hosted and who manages domain/cloud accounts is unspecified.",
            "patterns": [r"\bhosting\b", r"\baws\b", r"\bvercel\b", r"\bdomain\b", r"\bdeploy\b"],
        },
    ],
}


def detect_missing_requirements(text: str, signals: Dict[str, Any]) -> List[RequirementItem]:
    domain = signals.get("domain", "general_web")
    checks = DOMAIN_REQUIREMENT_CHECKS.get(domain, DOMAIN_REQUIREMENT_CHECKS["general_web"])
    explicit_deadlines = signals.get("deadlines", {}).get("explicit", [])

    missing: List[RequirementItem] = []
    for check in checks:
        if check["key"] == "deadline" and explicit_deadlines:
            continue
        found = any(re.search(pat, text, flags=re.IGNORECASE) for pat in check["patterns"])
        if not found:
            missing.append(
                RequirementItem(
                    id=make_id("req_m", check["key"]),
                    title=check["title"],
                    description=check["description"],
                    category=check["category"],
                    status="missing",
                    evidence="Not stated in original client message",
                    confidence=0.92,
                    sourceType="ai_interpretation",
                    reason=f"Expected project category '{check['category']}' has no explicit details in the request.",
                    approved=False,
                )
            )
    return missing
