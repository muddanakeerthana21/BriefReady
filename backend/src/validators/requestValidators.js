const { body } = require('express-validator');

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2 to 100 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
];

const loginValidation = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

const forgotPasswordValidation = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
];

const resetPasswordValidation = [
  body('token').trim().notEmpty().withMessage('Reset token is required.'),
  body('password').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long.'),
];

const projectValidation = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Project title must be 2 to 160 characters.'),
  body('originalRequest').trim().isLength({ min: 10 }).withMessage('Client request must be at least 10 characters.'),
  body('clientName').optional().trim().isLength({ max: 120 }),
];

const analysisCreateValidation = [
  body('projectId').optional().isMongoId().withMessage('Invalid projectId.'),
  body('title').optional().trim().isLength({ min: 2, max: 160 }),
  body('originalRequest').optional().trim().isLength({ min: 10, max: 20000 }),
  body('useLlm').optional().isBoolean(),
];

const simulateValidation = [
  body('scenarioName').trim().isLength({ min: 2, max: 160 }).withMessage('Scenario name is required.'),
  body('changedDecision').trim().isLength({ min: 3, max: 500 }).withMessage('Changed decision description is required.'),
];

module.exports = {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  projectValidation,
  analysisCreateValidation,
  simulateValidation,
};
