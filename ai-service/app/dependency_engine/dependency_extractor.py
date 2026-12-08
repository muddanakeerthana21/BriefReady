from typing import Dict, List

from app.schemas.analysis import DependencyEdge, DependencyNode, RequirementItem


DOMAIN_DEPENDENCY_RULES = [
    {
        "source_match": ["payment gateway", "payment method", "purchase mechanism"],
        "target_title": "Payment Architecture & Checkout Integration",
        "target_category": "Checkout & Payments",
        "reason": "Payment provider selection determines SDKs, webhook verification, and checkout API structure.",
        "downstream": [
            ("Transaction Validation & Order Confirmation", "Checkout & Payments", "Order confirmation depends on payment gateway callbacks and status rules."),
            ("Payment & Checkout Testing", "Acceptance & QA", "End-to-end payment tests require sandbox keys and chosen provider flows."),
        ],
    },
    {
        "source_match": ["user login", "authentication", "user roles"],
        "target_title": "Session, Role & Access Control Architecture",
        "target_category": "Authentication & Users",
        "reason": "Authentication and role definitions govern protected routes, admin access, and customer account flows.",
        "downstream": [
            ("Customer Order History & Account Views", "Authentication & Users", "User-specific views depend on confirmed authentication rules."),
        ],
    },
    {
        "source_match": ["product management", "catalog"],
        "target_title": "Product Data Schema & Media Storage",
        "target_category": "Catalog & Inventory",
        "reason": "Product management requires finalized product attributes, variants, pricing, and image storage.",
        "downstream": [
            ("Storefront Product Listing & Cart Calculation", "Catalog & Inventory", "Cart totals and storefront display depend on the product data model."),
        ],
    },
    {
        "source_match": ["delivery", "shipping"],
        "target_title": "Shipping Calculation & Fulfillment Workflow",
        "target_category": "Logistics & Fulfillment",
        "reason": "Delivery rules determine shipping fee calculation during checkout and post-purchase order tracking.",
        "downstream": [
            ("Final Checkout Total & Tax Calculation", "Checkout & Payments", "Order totals depend on confirmed shipping rules."),
        ],
    },
    {
        "source_match": ["exact website pages", "pages", "sitemap"],
        "target_title": "UI Navigation & Page Wireframes",
        "target_category": "Content & Pages",
        "reason": "Confirmed page inventory is required before finalizing routes, navigation, and UI components.",
        "downstream": [],
    },
    {
        "source_match": ["deadline", "quickly"],
        "target_title": "Milestone Schedule & MVP Scope Lock",
        "target_category": "Timeline & Deadlines",
        "reason": "Target delivery date governs sprint capacity, phasing, and launch readiness.",
        "downstream": [],
    },
]


def extract_dependencies(
    confirmed: List[RequirementItem],
    unclear: List[RequirementItem],
    missing: List[RequirementItem],
) -> Dict[str, List]:
    all_reqs = confirmed + unclear + missing
    nodes: Dict[str, DependencyNode] = {}
    edges: List[DependencyEdge] = []
    edge_keys = set()

    for req in all_reqs:
        nodes[req.id] = DependencyNode(
            id=req.id,
            label=req.title,
            category=req.category,
            status=req.status,
            description=req.description,
        )

    for req in all_reqs:
        title_l = req.title.lower()
        for rule in DOMAIN_DEPENDENCY_RULES:
            if any(k in title_l for k in rule["source_match"]):
                target_id = f"dep_node_{rule['target_title'].lower().replace(' ', '_').replace('&', 'and')[:28]}"
                if target_id not in nodes:
                    nodes[target_id] = DependencyNode(
                        id=target_id,
                        label=rule["target_title"],
                        category=rule["target_category"],
                        status="unclear" if req.status != "confirmed" else "confirmed",
                        description=rule["reason"],
                    )
                ekey = f"{req.id}->{target_id}"
                if ekey not in edge_keys:
                    edge_keys.add(ekey)
                    edges.append(
                        DependencyEdge(
                            id=f"edge_{len(edges)+1}",
                            source=req.id,
                            target=target_id,
                            reason=rule["reason"],
                            ruleSource="domain_rule",
                            unresolved=(req.status != "confirmed"),
                        )
                    )

                prev_id = target_id
                for ds_title, ds_cat, ds_reason in rule["downstream"]:
                    ds_id = f"dep_node_{ds_title.lower().replace(' ', '_').replace('&', 'and')[:28]}"
                    if ds_id not in nodes:
                        nodes[ds_id] = DependencyNode(
                            id=ds_id,
                            label=ds_title,
                            category=ds_cat,
                            status="unclear" if req.status != "confirmed" else "confirmed",
                            description=ds_reason,
                        )
                    ds_ekey = f"{prev_id}->{ds_id}"
                    if ds_ekey not in edge_keys:
                        edge_keys.add(ds_ekey)
                        edges.append(
                            DependencyEdge(
                                id=f"edge_{len(edges)+1}",
                                source=prev_id,
                                target=ds_id,
                                reason=ds_reason,
                                ruleSource="domain_rule",
                                unresolved=(req.status != "confirmed"),
                            )
                        )
                    prev_id = ds_id

    return {"nodes": list(nodes.values()), "edges": edges}
