from typing import Any, Dict, List

from app.schemas.analysis import (
    DefinitionOfDoneItem,
    DeliverableItem,
    DependencyGraph,
    DominoChain,
    ProjectBriefData,
    RequirementItem,
    SmartQuestion,
)


def generate_project_brief(
    project_title: str,
    original_text: str,
    domain: str,
    confirmed: List[RequirementItem],
    unclear: List[RequirementItem],
    missing: List[RequirementItem],
    deliverables: List[DeliverableItem],
    signals: Dict[str, Any],
    graph: DependencyGraph,
    domino_chains: List[DominoChain],
    questions: List[SmartQuestion],
    dod_items: List[DefinitionOfDoneItem],
) -> ProjectBriefData:
    overview = (
        f"Project '{project_title}' ({domain.replace('_', ' ').title()}) derived from client request: "
        f"\"{original_text.strip()[:320]}{'...' if len(original_text.strip()) > 320 else ''}\""
    )

    objectives = [
        f"Deliver {r.title.lower()} (evidenced: \"{r.evidence}\")."
        for r in confirmed[:5]
    ] or ["Clarify core project objectives with the client (To be confirmed)."]

    confirmed_lines = [
        f"{r.title} — Evidence: \"{r.evidence}\""
        for r in confirmed
    ]

    unclear_lines = [
        f"{r.title} [To be confirmed] — {r.description}"
        for r in unclear
    ]

    missing_lines = [
        f"{r.title} [To be confirmed] — {r.description}"
        for r in missing
    ]

    deliverable_lines = [
        f"{d.name} ({d.type}) — Status: {'Confirmed' if d.status == 'confirmed' else 'To be confirmed'}"
        for d in deliverables
    ]

    constraints = [
        f"{c['title']} — Evidence: \"{c['evidence']}\""
        for c in signals.get("constraints", [])
    ] or ["Non-functional, budget, and platform constraints: To be confirmed."]

    responsibilities = [
        f"{r['title']} — Evidence: \"{r['evidence']}\""
        for r in signals.get("responsibilities", [])
    ] or ["Client vs. development team responsibilities (content, assets, hosting): To be confirmed."]

    node_map = {n.id: n.label for n in graph.nodes}
    dep_lines = [
        f"{node_map.get(e.source, e.source)} -> {node_map.get(e.target, e.target)} ({'Unresolved' if e.unresolved else 'Confirmed'}): {e.reason}"
        for e in graph.edges
    ] or ["No dependency edges identified yet."]

    risk_lines = [
        f"[{d.priority.upper()}] {d.triggerRequirement}: {d.directImpact} Secondary potential impact: {d.secondaryImpact}"
        for d in domino_chains
    ] or ["No critical unresolved impact chains identified."]

    question_lines = [
        f"[{q.priority.upper()}] {q.question}"
        for q in questions
    ]

    dod_lines = [
        f"{d.requirementTitle}: {d.criteria}"
        for d in dod_items
    ]

    return ProjectBriefData(
        projectOverview=overview,
        projectObjectives=objectives,
        confirmedRequirements=confirmed_lines,
        unclearRequirements=unclear_lines,
        missingInformation=missing_lines,
        deliverables=deliverable_lines,
        constraints=constraints,
        responsibilities=responsibilities,
        dependencies=dep_lines,
        risksAndImpacts=risk_lines,
        clarificationQuestions=question_lines,
        definitionOfDone=dod_lines,
    )
