from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


RequirementStatus = Literal["confirmed", "unclear", "missing"]
SourceType = Literal[
    "explicit_client",
    "ai_interpretation",
    "developer_assumption",
    "client_confirmed",
]
QuestionPriority = Literal["critical", "important", "optional"]
DeliverableType = Literal[
    "feature",
    "page",
    "functionality",
    "constraint",
    "deadline",
    "responsibility",
    "deliverable",
]


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=20000)
    projectTitle: Optional[str] = Field(default=None, max_length=200)
    context: Optional[str] = Field(default=None, max_length=2000)
    useLlm: bool = True


class RequirementItem(BaseModel):
    id: str
    title: str
    description: str
    category: str
    status: RequirementStatus
    evidence: str = ""
    confidence: float = Field(default=0.85, ge=0.0, le=1.0)
    sourceType: SourceType = "explicit_client"
    reason: Optional[str] = None
    approved: bool = False


class VagueTermItem(BaseModel):
    id: str
    term: str
    sentence: str
    reason: str
    clarificationNeeded: str
    severity: Literal["high", "medium", "low"] = "medium"


class DeliverableItem(BaseModel):
    id: str
    name: str
    type: DeliverableType
    evidence: str = ""
    status: Literal["confirmed", "to_be_confirmed"] = "confirmed"
    checklistSteps: List[str] = Field(default_factory=list)


class ContradictionItem(BaseModel):
    id: str
    statementA: str
    statementB: str
    explanation: str
    severity: Literal["high", "medium", "low"] = "high"
    resolutionQuestion: str
    resolved: bool = False


class AssumptionItem(BaseModel):
    id: str
    statement: str
    layer: SourceType
    riskIfWrong: str
    requiresClientApproval: bool = True
    approved: bool = False
    evidence: str = ""


class ScopeAlertItem(BaseModel):
    id: str
    originalScope: str
    expandedExpectation: str
    affectedDeliverables: List[str] = Field(default_factory=list)
    requiresClientApproval: bool = True
    severity: Literal["high", "medium", "low"] = "medium"
    evidence: str = ""


class DependencyNode(BaseModel):
    id: str
    label: str
    category: str
    status: RequirementStatus
    description: str = ""


class DependencyEdge(BaseModel):
    id: str
    source: str
    target: str
    reason: str
    ruleSource: Literal["project_context", "domain_rule", "user_defined"] = "domain_rule"
    unresolved: bool = False


class DependencyGraph(BaseModel):
    nodes: List[DependencyNode] = Field(default_factory=list)
    edges: List[DependencyEdge] = Field(default_factory=list)
    unresolvedIds: List[str] = Field(default_factory=list)


class DominoChain(BaseModel):
    id: str
    triggerRequirement: str
    triggerStatus: RequirementStatus
    directImpact: str
    secondaryImpact: str
    affectedDeliverables: List[str] = Field(default_factory=list)
    riskLevel: Literal["high", "medium", "low"] = "high"
    recommendedAction: str
    priority: Literal["critical", "high", "medium", "low"] = "high"
    steps: List[str] = Field(default_factory=list)
    disclaimer: str = "Potential downstream impact based on dependency rules, not a guaranteed outcome."


class SmartQuestion(BaseModel):
    id: str
    question: str
    priority: QuestionPriority
    category: str
    whyItMatters: str
    relatedRequirementId: Optional[str] = None
    answered: bool = False
    answerText: str = ""


class CategoryScore(BaseModel):
    category: str
    status: RequirementStatus
    weight: int
    earned: int
    details: str


class CompletenessBreakdown(BaseModel):
    score: int = Field(ge=0, le=100)
    maxScore: int = 100
    coveredCategories: List[str] = Field(default_factory=list)
    unclearCategories: List[str] = Field(default_factory=list)
    missingCategories: List[str] = Field(default_factory=list)
    categoryDetails: List[CategoryScore] = Field(default_factory=list)
    nextSteps: List[str] = Field(default_factory=list)
    methodology: str
    disclaimer: str = "Indicative readiness score based on documented requirement categories. A high score does not guarantee project success."


class DefinitionOfDoneItem(BaseModel):
    id: str
    requirementTitle: str
    criteria: str
    status: Literal["confirmed", "to_be_confirmed"] = "to_be_confirmed"
    evidence: str = ""


class ProjectBriefData(BaseModel):
    projectOverview: str
    projectObjectives: List[str] = Field(default_factory=list)
    confirmedRequirements: List[str] = Field(default_factory=list)
    unclearRequirements: List[str] = Field(default_factory=list)
    missingInformation: List[str] = Field(default_factory=list)
    deliverables: List[str] = Field(default_factory=list)
    constraints: List[str] = Field(default_factory=list)
    responsibilities: List[str] = Field(default_factory=list)
    dependencies: List[str] = Field(default_factory=list)
    risksAndImpacts: List[str] = Field(default_factory=list)
    clarificationQuestions: List[str] = Field(default_factory=list)
    definitionOfDone: List[str] = Field(default_factory=list)


class AnalysisResponse(BaseModel):
    projectDomain: str
    summary: str
    sentences: List[str] = Field(default_factory=list)
    confirmedRequirements: List[RequirementItem] = Field(default_factory=list)
    unclearRequirements: List[RequirementItem] = Field(default_factory=list)
    missingRequirements: List[RequirementItem] = Field(default_factory=list)
    vagueTerms: List[VagueTermItem] = Field(default_factory=list)
    deliverables: List[DeliverableItem] = Field(default_factory=list)
    contradictions: List[ContradictionItem] = Field(default_factory=list)
    assumptions: List[AssumptionItem] = Field(default_factory=list)
    scopeAlerts: List[ScopeAlertItem] = Field(default_factory=list)
    dependencyGraph: DependencyGraph
    dominoChains: List[DominoChain] = Field(default_factory=list)
    smartQuestions: List[SmartQuestion] = Field(default_factory=list)
    completeness: CompletenessBreakdown
    definitionOfDone: List[DefinitionOfDoneItem] = Field(default_factory=list)
    projectBrief: ProjectBriefData
    analysisSource: Literal["llm-hybrid", "rule-based-fallback"] = "rule-based-fallback"
    llmFallbackReason: Optional[str] = None
    processedAt: str


class SimulateRequest(BaseModel):
    originalText: str = ""
    projectDomain: str = "general"
    requirements: List[Dict[str, Any]] = Field(default_factory=list)
    dependencies: List[Dict[str, Any]] = Field(default_factory=list)
    scenarioName: str = Field(..., min_length=2, max_length=160)
    changedDecision: str = Field(..., min_length=3, max_length=500)
    targetCategory: Optional[str] = None


class SimulationResponse(BaseModel):
    scenarioName: str
    changedDecision: str
    affectedRequirements: List[str] = Field(default_factory=list)
    newDependencies: List[str] = Field(default_factory=list)
    additionalTasks: List[str] = Field(default_factory=list)
    testingImpact: List[str] = Field(default_factory=list)
    potentialRisks: List[str] = Field(default_factory=list)
    scopeComparison: Dict[str, Any] = Field(default_factory=dict)
    basedOnRules: List[str] = Field(default_factory=list)
    disclaimer: str = (
        "Simulation derived from project requirements and predefined dependency rules. "
        "Exact cost and delivery estimates are omitted because sufficient baseline data is not confirmed."
    )
