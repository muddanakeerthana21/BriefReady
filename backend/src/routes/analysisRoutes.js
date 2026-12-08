const express = require('express');
const {
  createAnalysis,
  getAnalysisById,
  updateAnalysis,
  getDominoEffects,
  getDependencies,
  simulateScenario,
  getSmartQuestions,
} = require('../controllers/analysisController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { analysisCreateValidation, simulateValidation } = require('../validators/requestValidators');

const router = express.Router();

router.use(protect);

router.post('/', analysisCreateValidation, validateRequest, createAnalysis);
router.get('/:id', getAnalysisById);
router.put('/:id', updateAnalysis);

router.get('/:id/domino', getDominoEffects);
router.get('/:id/dependencies', getDependencies);
router.post('/:id/simulate', simulateValidation, validateRequest, simulateScenario);
router.get('/:id/questions', getSmartQuestions);

module.exports = router;
