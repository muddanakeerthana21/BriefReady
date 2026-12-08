from typing import Dict, List

from app.schemas.analysis import DominoChain


def assess_domino_risks(chains: List[DominoChain]) -> Dict[str, int]:
    summary = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for chain in chains:
        if chain.priority in summary:
            summary[chain.priority] += 1
    return summary
