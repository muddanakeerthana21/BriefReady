from app.schemas.analysis import SimulateRequest, SimulationResponse
from app.simulator.scenario_impact import evaluate_scenario_impact


def run_simulation(request: SimulateRequest) -> SimulationResponse:
    impact = evaluate_scenario_impact(
        changed_decision=request.changedDecision,
        requirements=request.requirements,
        dependencies=request.dependencies,
        project_domain=request.projectDomain,
    )
    return SimulationResponse(
        scenarioName=request.scenarioName,
        changedDecision=request.changedDecision,
        affectedRequirements=impact["affectedRequirements"],
        newDependencies=impact["newDependencies"],
        additionalTasks=impact["additionalTasks"],
        testingImpact=impact["testingImpact"],
        potentialRisks=impact["potentialRisks"],
        scopeComparison=impact["scopeComparison"],
        basedOnRules=impact["basedOnRules"],
    )
