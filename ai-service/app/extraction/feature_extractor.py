import re
from typing import Any, Dict, List

from app.utils.text_helpers import find_best_evidence, make_id


FEATURE_CATALOG: List[Dict[str, Any]] = [
    {
        "key": "ecommerce_platform",
        "title": "E-commerce website",
        "category": "Core Platform",
        "patterns": [r"\be-?commerce\b", r"\bonline store\b", r"\bonline shop\b", r"\bshopping site\b"],
        "deliverable_type": "deliverable",
        "description": "Web-based e-commerce storefront platform.",
        "checklist": ["Storefront layout", "Responsive product browsing", "Environment setup"],
    },
    {
        "key": "user_auth",
        "title": "User login and authentication",
        "category": "Authentication & Users",
        "patterns": [
            r"\buser login\b", r"\blogin\b", r"\bsign\s?in\b", r"\buser accounts?\b",
            r"\bauthentication\b", r"\bregister\b", r"\bsign\s?up\b",
        ],
        "deliverable_type": "feature",
        "description": "User authentication and login capability.",
        "checklist": ["Login endpoint & UI", "Password hashing", "Session/JWT management"],
    },
    {
        "key": "product_management",
        "title": "Product management",
        "category": "Catalog & Inventory",
        "patterns": [
            r"\bproduct management\b", r"\bmanage products\b", r"\badd products\b",
            r"\bproduct catalog\b", r"\binventory management\b", r"\bedit products\b",
        ],
        "deliverable_type": "feature",
        "description": "Create, update, and organize products in the store.",
        "checklist": ["Product schema & API", "Create/edit/delete product views", "Product listing display"],
    },
    {
        "key": "customer_purchasing",
        "title": "Customer purchasing capability",
        "category": "Checkout & Payments",
        "patterns": [
            r"\bpurchase products\b", r"\bbuy products\b", r"\bcheckout\b",
            r"\bshopping cart\b", r"\bplace orders?\b", r"\bmake payments?\b",
        ],
        "deliverable_type": "functionality",
        "description": "End-to-end flow enabling customers to purchase products.",
        "checklist": ["Cart / item selection", "Order creation workflow", "Checkout confirmation"],
    },
    {
        "key": "admin_dashboard",
        "title": "Admin dashboard",
        "category": "Administration",
        "patterns": [r"\badmin panel\b", r"\badmin dashboard\b", r"\bbackoffice\b", r"\bmanagement portal\b"],
        "deliverable_type": "page",
        "description": "Administrative interface for managing system resources.",
        "checklist": ["Admin role guard", "Overview metrics", "Resource management views"],
    },
    {
        "key": "search_filter",
        "title": "Search and filtering",
        "category": "Catalog & Inventory",
        "patterns": [r"\bsearch\b", r"\bfilter(?:ing|s)?\b", r"\bsort(?:ing)?\b"],
        "deliverable_type": "functionality",
        "description": "Search and filtering controls for records or products.",
        "checklist": ["Search query API", "Filter UI controls"],
    },
    {
        "key": "notifications",
        "title": "Email / system notifications",
        "category": "Communication",
        "patterns": [r"\bemail notifications?\b", r"\bpush notifications?\b", r"\bnotifications?\b", r"\balerts?\b"],
        "deliverable_type": "functionality",
        "description": "Automated user or admin notifications.",
        "checklist": ["Notification triggers", "Delivery template/channel"],
    },
    {
        "key": "reporting_analytics",
        "title": "Analytics and reporting",
        "category": "Analytics",
        "patterns": [r"\banalytics\b", r"\breporting\b", r"\breports?\b", r"\bcharts?\b", r"\bmetrics\b"],
        "deliverable_type": "feature",
        "description": "Metrics tracking and reporting views.",
        "checklist": ["Event/metric aggregation", "Dashboard charts"],
    },
    {
        "key": "payment_gateway",
        "title": "Payment gateway integration",
        "category": "Checkout & Payments",
        "patterns": [r"\bstripe\b", r"\bpaypal\b", r"\brazorpay\b", r"\bpayment gateway\b", r"\bcredit card\b", r"\bcash on delivery\b"],
        "deliverable_type": "functionality",
        "description": "Specific payment processing mechanism.",
        "checklist": ["Gateway SDK/API integration", "Webhook/callback verification", "Failure handling"],
    },
    {
        "key": "booking_scheduling",
        "title": "Booking and scheduling",
        "category": "Core Platform",
        "patterns": [r"\bbooking\b", r"\bappointment\b", r"\bcalendar\b", r"\breservation\b", r"\btime slot\b"],
        "deliverable_type": "feature",
        "description": "Scheduling and booking workflow.",
        "checklist": ["Availability rules", "Booking flow", "Conflict prevention"],
    },
    {
        "key": "api_integration",
        "title": "External API / third-party integration",
        "category": "Integrations",
        "patterns": [r"\bthird[- ]party\b", r"\bwebhook\b", r"\brest api\b", r"\bcrm\b", r"\berp\b"],
        "deliverable_type": "functionality",
        "description": "Integration with external APIs or services.",
        "checklist": ["API client", "Auth & retry policy"],
    },
    {
        "key": "cms_content",
        "title": "Content management / blog",
        "category": "Content & Pages",
        "patterns": [r"\bcms\b", r"\bblog\b", r"\barticles?\b", r"\blanding page\b"],
        "deliverable_type": "page",
        "description": "Managed content or editorial pages.",
        "checklist": ["Content model", "Public display pages"],
    },
]


def extract_features(text: str, sentences: List[str]) -> List[Dict[str, Any]]:
    found: List[Dict[str, Any]] = []
    seen_keys = set()

    for item in FEATURE_CATALOG:
        matched_phrase = None
        for pattern in item["patterns"]:
            match = re.search(pattern, text, flags=re.IGNORECASE)
            if match:
                matched_phrase = match.group(0)
                break
        if matched_phrase and item["key"] not in seen_keys:
            seen_keys.add(item["key"])
            evidence = find_best_evidence(matched_phrase, sentences, text)
            found.append(
                {
                    "id": make_id("feat", item["key"]),
                    "key": item["key"],
                    "title": item["title"],
                    "category": item["category"],
                    "description": item["description"],
                    "matchedPhrase": matched_phrase,
                    "evidence": evidence,
                    "deliverableType": item["deliverable_type"],
                    "checklist": item["checklist"],
                }
            )

    # Also catch explicit page mentions like "home page", "about page", "contact page", "dashboard page"
    page_matches = re.finditer(
        r"\b([a-zA-Z0-9\- ]{2,25}?)\s+pages?\b",
        text,
        flags=re.IGNORECASE,
    )
    for m in page_matches:
        raw_page = m.group(0).strip()
        prefix = m.group(1).strip().lower()
        if prefix in {"all", "any", "the", "a", "some", "several", "web", "website", "these", "those"}:
            continue
        key = f"page_{prefix.replace(' ', '_')}"
        if key not in seen_keys:
            seen_keys.add(key)
            found.append(
                {
                    "id": make_id("page", key),
                    "key": key,
                    "title": raw_page.title(),
                    "category": "Content & Pages",
                    "description": f"Explicitly requested page: {raw_page}.",
                    "matchedPhrase": raw_page,
                    "evidence": find_best_evidence(raw_page, sentences, text),
                    "deliverableType": "page",
                    "checklist": [f"Design {raw_page}", f"Implement {raw_page}"],
                }
            )

    return found
