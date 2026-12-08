from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.classification.requirement_classifier import classify_requirements
from app.core.security import verify_backend_key
from app.dependency_engine.dependency_graph import build_dependency_graph
from app.domino_engine.impact_analyzer import analyze_domino_effects
from app.extraction.requirement_extractor import extract_all_signals
from app.generation.brief_generator import generate_project_brief
from app.generation.checklist_generator import generate_deliverables_checklist
from app.generation.definition_of_done import generate_definition_of_done
from app.generation.question_generator import generate_smart_questions
from app.integrations.llm_client import enrich_with_llm
from app.intelligence.assumption_detector import detect_assumptions
from app.intelligence.completeness_scorer import compute_completeness
from app.intelligence.contradiction_detector import detect_contradictions
from app.intelligence.scope_analyzer import analyze_scope_creep
from app.intelligence.vague_detector import detect_vague_terms
from app.preprocessing.text_processor import preprocess_text
from app.schemas.analysis import AnalysisResponse, AnalyzeRequest, AssumptionItem, SmartQuestion
from app.utils.text_helpers import make_id

router = APIRouter(tags=["Analysis"])


@router.post("/analyze", response_model=AnalysisResponse, dependencies=[Depends(verify_backend_key)])
async def analyze_client_request(payload: AnalyzeRequest) -> AnalysisResponse:
    # Step 1-2: Preprocess & split sentences
    preprocessed = preprocess_text(payload.text)
    sentences = preprocessed["sentences"]

    # Step 3-4: Extract signals & evidence
    signals = extract_all_signals(preprocessed)

    # Step 5-7: Vague terms & requirement classification (Confirmed / Unclear / Missing)
    vague_terms = detect_vague_terms(payload.text, sentences)
    confirmed, unclear, missing = classify_requirements(payload.text, signals, vague_terms)

    # Step 7-8: Contradictions, Assumption Firewall & Scope Creep
    contradictions = detect_contradictions(payload.text, sentences)
    assumptions = detect_assumptions(signals, confirmed, missing)
    scope_alerts = analyze_scope_creep(payload.text, sentences, signals)

    # Step 9-10: Dependency graph & Domino Effect chains
    dependency_graph = build_dependency_graph(confirmed, unclear, missing)
    domino_chains = analyze_domino_effects(unclear, missing, dependency_graph)

    # Step 11: Prioritized smart questions
    smart_questions = generate_smart_questions(confirmed, unclear, missing, vague_terms, contradictions)

    # Completeness score & Definition of Done
    completeness = compute_completeness(confirmed, unclear, missing)
    dod_items = generate_definition_of_done(confirmed, missing)
    deliverables = generate_deliverables_checklist(signals, missing)

    domain = preprocessed["domain"]
    rule_summary = (
        f"Identified {len(confirmed)} confirmed requirement(s), {len(unclear)} unclear item(s), "
        f"and {len(missing)} missing requirement category(s) for a {domain.replace('_', ' ')} request. "
        f"Indicative completeness score is {completeness.score}/100."
    )

    analysis_source = "rule-based-fallback"
    fallback_reason = "LLM enrichment skipped by request."
    summary = rule_summary

    if payload.useLlm:
        llm_data, reason = await enrich_with_llm(
            original_text=payload.text,
            rule_summary=rule_summary,
            confirmed_titles=[c.title for c in confirmed],
            missing_titles=[m.title for m in missing],
        )
        if llm_data:
            analysis_source = "llm-hybrid"
            fallback_reason = None
            if isinstance(llm_data.get("summary"), str) and llm_data["summary"].strip():
                summary = llm_data["summary"].strip()
            existing_q = {q.question.lower() for q in smart_questions}
            for extra_q in llm_data.get("additionalQuestions", [])[:3]:
                q_str = str(extra_q.get("question", "")).strip()
                if q_str and q_str.lower() not in existing_q:
                    existing_q.add(q_str.lower())
                    smart_questions.append(
                        SmartQuestion(
                            id=make_id("q_llm", q_str),
                            question=q_str,
                            priority=extra_q.get("priority", "important")
                            if extra_q.get("priority") in {"critical", "important", "optional"}
                            else "important",
                            category=str(extra_q.get("category", "Clarification")),
                            whyItMatters=str(extra_q.get("whyItMatters", "Recommended by semantic review.")),
                        )
                    )
            for extra_a in llm_data.get("additionalAssumptions", [])[:2]:
                stmt = str(extra_a.get("statement", "")).strip()
                if stmt:
                    assumptions.append(
                        AssumptionItem(
                            id=make_id("asmp_llm", stmt),
                            statement=stmt,
                            layer="ai_interpretation",
                            riskIfWrong=str(extra_a.get("riskIfWrong", "Needs client confirmation.")),
                            requiresClientApproval=True,
                            approved=False,
                        )
                    )
        else:
            fallback_reason = reason

    project_title = payload.projectTitle or f"{domain.replace('_', ' ').title()} Project Brief"

    # Step 12: Generate editable Project Brief
    project_brief = generate_project_brief(
        project_title=project_title,
        original_text=payload.text,
        domain=domain,
        confirmed=confirmed,
        unclear=unclear,
        missing=missing,
        deliverables=deliverables,
        signals=signals,
        graph=dependency_graph,
        domino_chains=domino_chains,
        questions=smart_questions,
        dod_items=dod_items,
    )

    return AnalysisResponse(
        projectDomain=domain,
        summary=summary,
        sentences=sentences,
        confirmedRequirements=confirmed,
        unclearRequirements=unclear,
        missingRequirements=missing,
        vagueTerms=vague_terms,
        deliverables=deliverables,
        contradictions=contradictions,
        assumptions=assumptions,
        scopeAlerts=scope_alerts,
        dependencyGraph=dependency_graph,
        dominoChains=domino_chains,
        smartQuestions=smart_questions,
        completeness=completeness,
        definitionOfDone=dod_items,
        projectBrief=project_brief,
        analysisSource=analysis_source,  # type: ignore[arg-type]
        llmFallbackReason=fallback_reason,
        processedAt=datetime.now(timezone.utc).isoformat(),
    )
