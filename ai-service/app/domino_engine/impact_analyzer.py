from typing import List

from app.domino_engine.impact_chain_builder import build_domino_chain
from app.domino_engine.impact_rules import IMPACT_RULES
from app.schemas.analysis import DependencyGraph, DominoChain, RequirementItem


def analyze_domino_effects(
    unclear: List[RequirementItem],
    missing: List[RequirementItem],
    graph: DependencyGraph,
) -> List[DominoChain]:
    chains: List[DominoChain] = []
    seen_rules = set()

    unresolved = missing + unclear
    for req in unresolved:
        title_l = req.title.lower()
        for idx, rule in enumerate(IMPACT_RULES):
            if idx in seen_rules:
                continue
            if any(kw in title_l for kw in rule["match_keywords"]):
                seen_rules.add(idx)
                chains.append(build_domino_chain(req.title, req.status, rule, graph))
                break

    # Sort critical/high priority first
    order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    chains.sort(key=lambda c: order.get(c.priority, 4))
    return chains
