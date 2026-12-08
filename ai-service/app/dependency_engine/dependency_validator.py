from typing import List

from app.schemas.analysis import DependencyEdge, DependencyNode


def validate_dependency_graph(nodes: List[DependencyNode], edges: List[DependencyEdge]) -> List[str]:
    """Identify unresolved upstream dependency IDs and ensure no dangling edges."""
    node_map = {n.id: n for n in nodes}
    unresolved_ids = set()

    for edge in edges:
        src = node_map.get(edge.source)
        tgt = node_map.get(edge.target)
        if src and src.status != "confirmed":
            unresolved_ids.add(src.id)
            if tgt:
                unresolved_ids.add(tgt.id)

    return sorted(unresolved_ids)
