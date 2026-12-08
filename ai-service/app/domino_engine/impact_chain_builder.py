from typing import List

from app.schemas.analysis import DependencyGraph, DominoChain
from app.utils.text_helpers import make_id


def enrich_chain_with_graph(chain: DominoChain, graph: DependencyGraph) -> DominoChain:
    """Append graph-derived downstream node names when matched in the dependency graph."""
    node_map = {n.id: n for n in graph.nodes}
    trigger_l = chain.triggerRequirement.lower()

    matched_nodes = [
        n.id
        for n in graph.nodes
        if n.label.lower() in trigger_l or trigger_l in n.label.lower()
    ]
    extra_deliverables: List[str] = []
    for edge in graph.edges:
        if edge.source in matched_nodes:
            tgt = node_map.get(edge.target)
            if tgt and tgt.label not in chain.affectedDeliverables:
                extra_deliverables.append(tgt.label)

    if extra_deliverables:
        chain.affectedDeliverables = list(dict.fromkeys(chain.affectedDeliverables + extra_deliverables))

    return chain


def build_domino_chain(
    trigger_title: str,
    trigger_status: str,
    rule: dict,
    graph: DependencyGraph,
) -> DominoChain:
    chain = DominoChain(
        id=make_id("domino", trigger_title),
        triggerRequirement=trigger_title,
        triggerStatus=trigger_status,  # type: ignore[arg-type]
        directImpact=rule["direct_impact"],
        secondaryImpact=rule["secondary_impact"],
        affectedDeliverables=list(rule["affected_deliverables"]),
        riskLevel=rule["risk_level"],
        recommendedAction=rule["recommended_action"],
        priority=rule["priority"],
        steps=list(rule["steps"]),
    )
    return enrich_chain_with_graph(chain, graph)
