const express = require('express');
const {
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
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { projectValidation } = require('../validators/requestValidators');

const router = express.Router();

router.use(protect);

router.post('/', projectValidation, validateRequest, createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

router.get('/:id/brief', getProjectBrief);
router.put('/:id/brief', updateProjectBrief);
router.get('/:id/export', exportProjectBrief);

router.post('/:id/decisions', createDecision);
router.get('/:id/decisions', getDecisions);
router.get('/:id/scenarios', getScenarios);

module.exports = router;
