const Project = require('../models/Project');
const Analysis = require('../models/Analysis');
const Requirement = require('../models/Requirement');
const Decision = require('../models/Decision');
const Scenario = require('../models/Scenario');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeWithAiService, simulateWithAiService } = require('../services/aiClient');

async function getOwnedAnalysis(analysisId, userId) {
  const analysis = await Analysis.findById(analysisId);
  if (!analysis) {
    throw new AppError('Analysis not found.', 404);
  }
  if (analysis.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to access this analysis.', 403);
  }
  return analysis;
}

const createAnalysis = asyncHandler(async (req, res) => {
  const { projectId, title, clientName, originalRequest, useLlm = true } = req.body;

  let project;
  if (projectId) {
    project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }
    if (project.userId.toString() !== req.user._id.toString()) {
      throw new AppError('You do not have permission to analyze this project.', 403);
    }
    if (originalRequest && originalRequest.trim().length >= 10) {
      project.originalRequest = originalRequest.trim();
    }
    if (title && title.trim().length >= 2) {
      project.title = title.trim();
    }
  } else {
    if (!originalRequest || originalRequest.trim().length < 10) {
      throw new AppError('Client request text (at least 10 characters) is required.', 400);
    }
    project = await Project.create({
      userId: req.user._id,
      title: (title && title.trim()) || 'Untitled Client Brief',
      clientName: clientName || 'Client',
      originalRequest: originalRequest.trim(),
      projectStatus: 'draft',
    });
  }

  const aiResult = await analyzeWithAiService({
    text: project.originalRequest,
    projectTitle: project.title,
    useLlm,
  });

  const analysis = await Analysis.create({
    projectId: project._id,
    userId: req.user._id,
    projectDomain: aiResult.projectDomain,
    summary: aiResult.summary,
    sentences: aiResult.sentences || [],
    confirmedRequirements: aiResult.confirmedRequirements || [],
    unclearRequirements: aiResult.unclearRequirements || [],
    missingRequirements: aiResult.missingRequirements || [],
    vagueTerms: aiResult.vagueTerms || [],
    deliverables: aiResult.deliverables || [],
    contradictions: aiResult.contradictions || [],
    assumptions: aiResult.assumptions || [],
    scopeAlerts: aiResult.scopeAlerts || [],
    dependencyGraph: aiResult.dependencyGraph || { nodes: [], edges: [], unresolvedIds: [] },
    dominoChains: aiResult.dominoChains || [],
    smartQuestions: aiResult.smartQuestions || [],
    completeness: aiResult.completeness || { score: 0, maxScore: 100 },
    definitionOfDone: aiResult.definitionOfDone || [],
    completenessScore: aiResult.completeness?.score ?? 0,
    analysisSource: aiResult.analysisSource || 'rule-based-fallback',
    llmFallbackReason: aiResult.llmFallbackReason || null,
  });

  // Save normalized Requirement documents
  const allReqs = [
    ...(aiResult.confirmedRequirements || []),
    ...(aiResult.unclearRequirements || []),
    ...(aiResult.missingRequirements || []),
  ];
  if (allReqs.length > 0) {
    await Requirement.insertMany(
      allReqs.map((r) => ({
        projectId: project._id,
        analysisId: analysis._id,
        userId: req.user._id,
        externalId: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        status: r.status,
        evidence: r.evidence || '',
        confidence: r.confidence ?? 0.85,
        sourceType: r.sourceType || 'explicit_client',
        approved: Boolean(r.approved),
      }))
    );
  }

  project.latestAnalysisId = analysis._id;
  project.projectStatus = 'analyzed';
  project.projectBrief = {
    ...(aiResult.projectBrief || {}),
    lastEditedAt: new Date(),
  };
  await project.save();

  res.status(201).json({
    success: true,
    project,
    analysis,
  });
});

const getAnalysisById = asyncHandler(async (req, res) => {
  const analysis = await getOwnedAnalysis(req.params.id, req.user._id);
  const project = await Project.findById(analysis.projectId);
  res.status(200).json({
    success: true,
    analysis,
    project,
  });
});

const updateAnalysis = asyncHandler(async (req, res) => {
  const analysis = await getOwnedAnalysis(req.params.id, req.user._id);
  const {
    confirmedRequirements,
    unclearRequirements,
    missingRequirements,
    assumptions,
    contradictions,
    smartQuestions,
    dependencyGraph,
    decisionNote,
  } = req.body;

  if (Array.isArray(confirmedRequirements)) analysis.confirmedRequirements = confirmedRequirements;
  if (Array.isArray(unclearRequirements)) analysis.unclearRequirements = unclearRequirements;
  if (Array.isArray(missingRequirements)) analysis.missingRequirements = missingRequirements;
  if (Array.isArray(assumptions)) analysis.assumptions = assumptions;
  if (Array.isArray(contradictions)) analysis.contradictions = contradictions;
  if (Array.isArray(smartQuestions)) analysis.smartQuestions = smartQuestions;
  if (dependencyGraph && typeof dependencyGraph === 'object') {
    analysis.dependencyGraph = dependencyGraph;
  }

  // Recalculate indicative completeness score if requirement arrays changed
  if (
    Array.isArray(confirmedRequirements) ||
    Array.isArray(unclearRequirements) ||
    Array.isArray(missingRequirements)
  ) {
    const cCount = analysis.confirmedRequirements.length;
    const uCount = analysis.unclearRequirements.length;
    const mCount = analysis.missingRequirements.length;
    const total = cCount + uCount + mCount;
    if (total > 0) {
      const updatedScore = Math.min(100, Math.round(((cCount + uCount * 0.45) / total) * 100));
      analysis.completenessScore = updatedScore;
      analysis.completeness = {
        ...(analysis.completeness || {}),
        score: updatedScore,
      };
    }
  }

  analysis.markModified('confirmedRequirements');
  analysis.markModified('unclearRequirements');
  analysis.markModified('missingRequirements');
  analysis.markModified('assumptions');
  analysis.markModified('contradictions');
  analysis.markModified('smartQuestions');
  analysis.markModified('dependencyGraph');
  analysis.markModified('completeness');
  await analysis.save();

  if (decisionNote && typeof decisionNote === 'object') {
    await Decision.create({
      projectId: analysis.projectId,
      userId: req.user._id,
      requirementId: decisionNote.requirementId || '',
      requirementTitle: decisionNote.requirementTitle || 'Analysis Update',
      oldValue: decisionNote.oldValue ?? null,
      newValue: decisionNote.newValue ?? null,
      previousStatus: decisionNote.previousStatus || '',
      newStatus: decisionNote.newStatus || '',
      decisionStatus: decisionNote.decisionStatus || 'modified',
      notes: decisionNote.notes || '',
    });
  }

  res.status(200).json({ success: true, analysis });
});

const getDominoEffects = asyncHandler(async (req, res) => {
  const analysis = await getOwnedAnalysis(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    analysisId: analysis._id,
    projectId: analysis.projectId,
    dominoChains: analysis.dominoChains || [],
  });
});

const getDependencies = asyncHandler(async (req, res) => {
  const analysis = await getOwnedAnalysis(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    analysisId: analysis._id,
    projectId: analysis.projectId,
    dependencyGraph: analysis.dependencyGraph || { nodes: [], edges: [], unresolvedIds: [] },
  });
});

const simulateScenario = asyncHandler(async (req, res) => {
  const analysis = await getOwnedAnalysis(req.params.id, req.user._id);
  const project = await Project.findById(analysis.projectId);
  const { scenarioName, changedDecision, targetCategory } = req.body;

  const allReqs = [
    ...(analysis.confirmedRequirements || []),
    ...(analysis.unclearRequirements || []),
    ...(analysis.missingRequirements || []),
  ];

  const simResult = await simulateWithAiService({
    originalText: project?.originalRequest || '',
    projectDomain: analysis.projectDomain || 'general_web',
    requirements: allReqs,
    dependencies: analysis.dependencyGraph?.edges || [],
    scenarioName,
    changedDecision,
    targetCategory,
  });

  const scenario = await Scenario.create({
    projectId: analysis.projectId,
    userId: req.user._id,
    analysisId: analysis._id,
    scenarioName: simResult.scenarioName,
    changedDecision: simResult.changedDecision,
    affectedRequirements: simResult.affectedRequirements || [],
    dependencyChanges: simResult.newDependencies || [],
    additionalTasks: simResult.additionalTasks || [],
    testingImpact: simResult.testingImpact || [],
    potentialImpacts: simResult.potentialRisks || [],
    scopeComparison: simResult.scopeComparison || {},
    basedOnRules: simResult.basedOnRules || [],
  });

  res.status(201).json({
    success: true,
    scenario,
    simulation: simResult,
  });
});

const getSmartQuestions = asyncHandler(async (req, res) => {
  const analysis = await getOwnedAnalysis(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    analysisId: analysis._id,
    projectId: analysis.projectId,
    smartQuestions: analysis.smartQuestions || [],
  });
});

module.exports = {
  createAnalysis,
  getAnalysisById,
  updateAnalysis,
  getDominoEffects,
  getDependencies,
  simulateScenario,
  getSmartQuestions,
};
