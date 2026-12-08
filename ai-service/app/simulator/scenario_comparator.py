from typing import Any, Dict, List


def compare_scenarios(scenarios: List[Dict[str, Any]]) -> Dict[str, Any]:
    return {
        "count": len(scenarios),
        "scenarios": [
            {
                "name": s.get("scenarioName"),
                "scopeDelta": s.get("scopeComparison", {}).get("scopeDelta", "Unknown"),
                "complexityLevel": s.get("scopeComparison", {}).get("complexityLevel", "Medium"),
                "riskCount": len(s.get("potentialRisks", [])),
                "taskCount": len(s.get("additionalTasks", [])),
            }
            for s in scenarios
        ],
    }
