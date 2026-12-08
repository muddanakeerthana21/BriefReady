const Project = require('../models/Project');
const Analysis = require('../models/Analysis');
const Requirement = require('../models/Requirement');
const Decision = require('../models/Decision');
const Scenario = require('../models/Scenario');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { generateProjectBriefPdf } = require('../services/pdfExportService');

async function getOwnedProject(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }
  if (project.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to access this project.', 403);
  }
  return project;
}

const createProject = asyncHandler(async (req, res) => {
  const { title, clientName, originalRequest } = req.body;
  const project = await Project.create({
    userId: req.user._id,
    title,
    clientName: clientName || 'Client',
    originalRequest,
    projectStatus: 'draft',
  });

  res.status(201).json({ success: true, project });
});

const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ userId: req.user._id })
    .sort({ updatedAt: -1 })
    .populate('latestAnalysisId', 'completenessScore projectDomain analysisSource createdAt confirmedRequirements unclearRequirements missingRequirements');

  const recentDecisions = await Decision.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('projectId', 'title');

  res.status(200).json({
    success: true,
    projects,
    recentDecisions,
  });
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  let analysis = null;
  if (project.latestAnalysisId) {
    analysis = await Analysis.findById(project.latestAnalysisId);
  }
  const decisions = await Decision.find({ projectId: project._id, userId: req.user._id }).sort({ createdAt: -1 });
  const scenarios = await Scenario.find({ projectId: project._id, userId: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    project,
    analysis,
    decisions,
    scenarios,
  });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const { title, clientName, originalRequest, projectStatus } = req.body;

  if (title !== undefined) project.title = title;
  if (clientName !== undefined) project.clientName = clientName;
  if (originalRequest !== undefined) project.originalRequest = originalRequest;
  if (projectStatus && ['draft', 'analyzed', 'in_review', 'brief_finalized'].includes(projectStatus)) {
    project.projectStatus = projectStatus;
  }

  await project.save();
  res.status(200).json({ success: true, project });
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);

  await Promise.all([
    Analysis.deleteMany({ projectId: project._id }),
    Requirement.deleteMany({ projectId: project._id }),
    Decision.deleteMany({ projectId: project._id }),
    Scenario.deleteMany({ projectId: project._id }),
    Project.deleteOne({ _id: project._id }),
  ]);

  res.status(200).json({ success: true, message: 'Project and related analyses deleted.' });
});

const getProjectBrief = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const analysis = project.latestAnalysisId ? await Analysis.findById(project.latestAnalysisId) : null;

  res.status(200).json({
    success: true,
    projectId: project._id,
    title: project.title,
    clientName: project.clientName,
    projectStatus: project.projectStatus,
    projectBrief: project.projectBrief,
    completenessScore: analysis?.completenessScore ?? 0,
  });
});

const updateProjectBrief = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const incoming = req.body.projectBrief || req.body;

  const allowedFields = [
    'projectOverview',
    'projectObjectives',
    'confirmedRequirements',
    'unclearRequirements',
    'missingInformation',
    'deliverables',
    'constraints',
    'responsibilities',
    'dependencies',
    'risksAndImpacts',
    'clarificationQuestions',
    'definitionOfDone',
    'customNotes',
  ];

  const updatedBrief = { ...(project.projectBrief?.toObject ? project.projectBrief.toObject() : project.projectBrief || {}) };
  for (const field of allowedFields) {
    if (incoming[field] !== undefined) {
      updatedBrief[field] = incoming[field];
    }
  }
  updatedBrief.lastEditedAt = new Date();

  project.projectBrief = updatedBrief;
  if (req.body.projectStatus && ['draft', 'analyzed', 'in_review', 'brief_finalized'].includes(req.body.projectStatus)) {
    project.projectStatus = req.body.projectStatus;
  } else if (project.projectStatus === 'analyzed') {
    project.projectStatus = 'in_review';
  }

  await project.save();

  await Decision.create({
    projectId: project._id,
    userId: req.user._id,
    requirementId: 'project_brief',
    requirementTitle: 'Project Brief Document',
    oldValue: 'Previous brief revision',
    newValue: 'Updated brief sections',
    previousStatus: project.projectStatus,
    newStatus: project.projectStatus,
    decisionStatus: 'modified',
    notes: 'User edited and saved the project brief.',
  });

  res.status(200).json({
    success: true,
    project,
    projectBrief: project.projectBrief,
  });
});

const exportProjectBrief = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const analysis = project.latestAnalysisId ? await Analysis.findById(project.latestAnalysisId) : null;
  generateProjectBriefPdf(project, analysis, res);
});

const createDecision = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const {
    requirementId,
    requirementTitle,
    oldValue,
    newValue,
    previousStatus,
    newStatus,
    decisionStatus,
    notes,
  } = req.body;

  const decision = await Decision.create({
    projectId: project._id,
    userId: req.user._id,
    requirementId: requirementId || '',
    requirementTitle: requirementTitle || '',
    oldValue: oldValue ?? null,
    newValue: newValue ?? null,
    previousStatus: previousStatus || '',
    newStatus: newStatus || '',
    decisionStatus: decisionStatus || 'modified',
    notes: notes || '',
  });

  res.status(201).json({ success: true, decision });
});

const getDecisions = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const decisions = await Decision.find({ projectId: project._id, userId: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, decisions });
});

const getScenarios = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  const scenarios = await Scenario.find({ projectId: project._id, userId: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, scenarios });
});

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectBrief,
  updateProjectBrief,
  exportProjectBrief,
  createDecision,
  getDecisions,
  getScenarios,
};
