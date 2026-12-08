from typing import List

from app.dependency_engine.dependency_extractor import extract_dependencies
from app.dependency_engine.dependency_validator import validate_dependency_graph
from app.schemas.analysis import DependencyGraph, RequirementItem


def build_dependency_graph(
    confirmed: List[RequirementItem],
    unclear: List[RequirementItem],
    missing: List[RequirementItem],
) -> DependencyGraph:
    extracted = extract_dependencies(confirmed, unclear, missing)
    nodes = extracted["nodes"]
    edges = extracted["edges"]
    unresolved_ids = validate_dependency_graph(nodes, edges)

    return DependencyGraph(
        nodes=nodes,
        edges=edges,
        unresolvedIds=unresolved_ids,
    )
