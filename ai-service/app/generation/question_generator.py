from typing import List

from app.schemas.analysis import ContradictionItem, RequirementItem, SmartQuestion, VagueTermItem
from app.utils.text_helpers import make_id


QUESTION_TEMPLATES = {
    "payment gateway": (
        "Which payment gateways should be supported (e.g., Stripe, PayPal, Razorpay, or Cash on Delivery)?",
        "critical",
        "Checkout architecture, security compliance, and backend webhook integration depend directly on the chosen payment method.",
    ),
    "purchase mechanism": (
        "Should customers pay online via card/wallet, use Cash on Delivery, or support both?",
        "critical",
        "Determines checkout workflow, third-party accounts, and order confirmation logic.",
    ),
    "exact website pages": (
        "How many pages should the website contain, and what is the exact list of required pages?",
        "critical",
        "Defines the UI sitemap, routing structure, and content preparation scope.",
    ),
    "deadline": (
        "What is the expected delivery date or target launch milestone?",
        "critical",
        "Controls sprint planning, MVP prioritization, and feasibility.",
    ),
    "delivery": (
        "What are the delivery/shipping arrangements (regions, flat-rate vs. live courier rates, and order tracking)?",
        "important",
        "Affects checkout total calculation and post-purchase fulfillment workflows.",
    ),
    "content": (
        "Who is responsible for providing product descriptions, images, branding assets, and legal/policy copy?",
        "important",
        "Prevents launch bottlenecks caused by missing catalog or marketing content.",
    ),
    "acceptance criteria": (
        "What acceptance criteria and testing sign-off standards will define project completion?",
        "important",
        "Establishes an objective Definition of Done before handover.",
    ),
    "hosting": (
        "Where will the application be hosted, and who owns the domain and cloud/hosting accounts?",
        "optional",
        "Avoids last-minute deployment delays and ownership confusion.",
    ),
    "user roles": (
        "What user roles exist (e.g., Guest, Customer, Store Admin) and what permissions should each role have?",
        "important",
        "Governs authentication guards and admin panel access.",
    ),
}


def generate_smart_questions(
    confirmed: List[RequirementItem],
    unclear: List[RequirementItem],
    missing: List[RequirementItem],
    vague_terms: List[VagueTermItem],
    contradictions: List[ContradictionItem],
) -> List[SmartQuestion]:
    questions: List[SmartQuestion] = []
    seen_q = set()

    # 1. Questions resolving contradictions first (Critical)
    for c in contradictions:
        q_text = c.resolutionQuestion
        if q_text.lower() not in seen_q:
            seen_q.add(q_text.lower())
            questions.append(
                SmartQuestion(
                    id=make_id("q", q_text),
                    question=q_text,
                    priority="critical",
                    category="Contradiction Resolution",
                    whyItMatters=c.explanation,
                    relatedRequirementId=c.id,
                )
            )

    # 2. Questions for missing & unclear requirements (skipping anything already confirmed)
    confirmed_text = " ".join(r.title.lower() for r in confirmed)

    for req in missing + unclear:
        title_l = req.title.lower()
        matched = False
        for key, (q_text, prio, why) in QUESTION_TEMPLATES.items():
            if key in title_l:
                # Don't ask if explicitly confirmed in a separate confirmed item
                if key == "deadline" and "timeline / deadline" in confirmed_text:
                    matched = True
                    break
                if q_text.lower() not in seen_q:
                    seen_q.add(q_text.lower())
                    questions.append(
                        SmartQuestion(
                            id=make_id("q", q_text),
                            question=q_text,
                            priority=prio,  # type: ignore[arg-type]
                            category=req.category,
                            whyItMatters=why,
                            relatedRequirementId=req.id,
                        )
                    )
                matched = True
                break

        if not matched and req.status == "unclear":
            # Vague term fallback question
            for vt in vague_terms:
                if vt.term.lower() in title_l:
                    if vt.term.lower() in {"quickly", "asap", "soon"}:
                        q_text = "What concrete target launch date or timeline corresponds to 'quickly'?"
                        prio = "critical"
                    elif vt.term.lower() in {"modern", "attractive", "clean"}:
                        q_text = f"Can you share 2-3 reference websites or brand guidelines illustrating what '{vt.term}' means to you?"
                        prio = "important"
                    elif vt.term.lower() in {"easy to use", "user-friendly", "simple"}:
                        q_text = f"Which key user journeys must feel '{vt.term}', and are there specific UX benchmarks or accessibility needs?"
                        prio = "important"
                    else:
                        q_text = f"What measurable criteria define '{vt.term}' for this project?"
                        prio = "important"

                    if q_text.lower() not in seen_q:
                        seen_q.add(q_text.lower())
                        questions.append(
                            SmartQuestion(
                                id=make_id("q", q_text),
                                question=q_text,
                                priority=prio,  # type: ignore[arg-type]
                                category=req.category,
                                whyItMatters=vt.reason,
                                relatedRequirementId=req.id,
                            )
                        )
                    break

    priority_order = {"critical": 0, "important": 1, "optional": 2}
    questions.sort(key=lambda q: priority_order.get(q.priority, 3))
    return questions
