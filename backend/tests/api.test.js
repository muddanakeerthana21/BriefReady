const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { connectDatabase } = require('../src/config/db');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Analysis = require('../src/models/Analysis');
const Decision = require('../src/models/Decision');
const Scenario = require('../src/models/Scenario');

jest.mock('../src/services/aiClient', () => ({
  analyzeWithAiService: jest.fn(async ({ text, projectTitle }) => ({
    projectDomain: 'ecommerce',
    summary: 'Identified 4 confirmed requirements, 2 unclear items, and 5 missing categories.',
    sentences: [text],
    confirmedRequirements: [
      {
        id: 'req_c_ecom',
        title: 'E-commerce website',
        description: 'Web-based storefront.',
        category: 'Core Platform',
        status: 'confirmed',
        evidence: 'Build a modern e-commerce website quickly with user login and product management.',
        confidence: 0.92,
        sourceType: 'explicit_client',
        approved: true,
      },
      {
        id: 'req_c_auth',
        title: 'User login and authentication',
        description: 'User login capability.',
        category: 'Authentication & Users',
        status: 'confirmed',
        evidence: 'user login',
        confidence: 0.92,
        sourceType: 'explicit_client',
        approved: true,
      },
    ],
    unclearRequirements: [
      {
        id: 'req_u_modern',
        title: "Unclear expectation: 'modern'",
        description: 'Subjective aesthetic term.',
        category: 'Design & Quality Expectations',
        status: 'unclear',
        evidence: 'modern e-commerce website',
        confidence: 0.85,
        sourceType: 'explicit_client',
        approved: false,
      },
    ],
    missingRequirements: [
      {
        id: 'req_m_payment',
        title: 'Payment gateway details',
        description: 'Missing payment provider.',
        category: 'Checkout & Payments',
        status: 'missing',
        evidence: 'Not stated in original client message',
        confidence: 0.92,
        sourceType: 'ai_interpretation',
        approved: false,
      },
    ],
    vagueTerms: [{ id: 'v_modern', term: 'modern', sentence: text, reason: 'Subjective', clarificationNeeded: 'Provide references', severity: 'medium' }],
    deliverables: [],
    contradictions: [],
    assumptions: [],
    scopeAlerts: [],
    dependencyGraph: { nodes: [], edges: [], unresolvedIds: [] },
    dominoChains: [
      {
        id: 'domino_1',
        triggerRequirement: 'Payment gateway details',
        triggerStatus: 'missing',
        directImpact: 'Payment architecture cannot be finalised.',
        secondaryImpact: 'Payment testing blocked.',
        affectedDeliverables: ['Checkout Flow'],
        riskLevel: 'high',
        recommendedAction: 'Confirm Stripe/PayPal/COD.',
        priority: 'critical',
        steps: ['Missing Payment Gateway Details', 'Architecture Unfinalised'],
      },
    ],
    smartQuestions: [
      {
        id: 'q_1',
        question: 'Which payment gateways should be supported?',
        priority: 'critical',
        category: 'Checkout & Payments',
        whyItMatters: 'Determines checkout integration.',
      },
    ],
    completeness: { score: 42, maxScore: 100 },
    definitionOfDone: [],
    projectBrief: {
      projectOverview: `Overview for ${projectTitle}`,
      projectObjectives: ['Deliver e-commerce storefront'],
      confirmedRequirements: ['E-commerce website'],
      unclearRequirements: ["Unclear expectation: 'modern' [To be confirmed]"],
      missingInformation: ['Payment gateway details [To be confirmed]'],
      deliverables: ['E-commerce website'],
      constraints: ['To be confirmed'],
      responsibilities: ['To be confirmed'],
      dependencies: [],
      risksAndImpacts: ['Payment architecture blocked'],
      clarificationQuestions: ['Which payment gateways should be supported?'],
      definitionOfDone: ['To be confirmed'],
    },
    analysisSource: 'rule-based-fallback',
    llmFallbackReason: 'Mocked in unit test',
  })),
  simulateWithAiService: jest.fn(async ({ scenarioName, changedDecision }) => ({
    scenarioName,
    changedDecision,
    affectedRequirements: ['Customer purchasing capability'],
    newDependencies: ['Stripe SDK -> Checkout API'],
    additionalTasks: ['Integrate payment webhooks'],
    testingImpact: ['Sandbox card testing'],
    potentialRisks: ['Merchant keys delay'],
    scopeComparison: { scopeDelta: 'Increases backend scope', complexityLevel: 'High' },
    basedOnRules: ['Checkout Rule'],
  })),
}));

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/briefready_test';

describe('BriefReady Backend REST API', () => {
  let tokenA;
  let tokenB;
  let projectId;
  let analysisId;

  beforeAll(async () => {
    await connectDatabase(TEST_URI);
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Analysis.deleteMany({}),
      Decision.deleteMany({}),
      Scenario.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  test('Health check responds 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('Register and login users with JWT, rejecting unauthenticated access', async () => {
    const unauth = await request(app).get('/api/projects');
    expect(unauth.status).toBe(401);

    const regA = await request(app).post('/api/auth/register').send({
      name: 'User Alpha',
      email: 'alpha@briefready.test',
      password: 'Password123!',
    });
    expect(regA.status).toBe(201);
    expect(regA.body.token).toBeTruthy();

    const loginA = await request(app).post('/api/auth/login').send({
      email: 'alpha@briefready.test',
      password: 'Password123!',
    });
    expect(loginA.status).toBe(200);
    tokenA = loginA.body.token;

    const regB = await request(app).post('/api/auth/register').send({
      name: 'User Beta',
      email: 'beta@briefready.test',
      password: 'Password123!',
    });
    expect(regB.status).toBe(201);
    tokenB = regB.body.token;
  });

  test('Create analysis, persist project & brief, and enforce ownership isolation', async () => {
    const createRes = await request(app)
      .post('/api/analysis')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Modern E-Commerce Website',
        originalRequest:
          'Build a modern e-commerce website quickly with user login and product management. Customers should be able to purchase products.',
      });

    expect(createRes.status).toBe(201);
    projectId = createRes.body.project._id;
    analysisId = createRes.body.analysis._id;
    expect(createRes.body.analysis.completenessScore).toBe(42);

    // User Beta must not access User Alpha's project or analysis
    const forbiddenProj = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenProj.status).toBe(403);

    const forbiddenAnalysis = await request(app)
      .get(`/api/analysis/${analysisId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenAnalysis.status).toBe(403);
  });

  test('Intelligence endpoints: domino, dependencies, questions, simulate', async () => {
    const domino = await request(app)
      .get(`/api/analysis/${analysisId}/domino`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(domino.status).toBe(200);
    expect(domino.body.dominoChains.length).toBeGreaterThan(0);

    const sim = await request(app)
      .post(`/api/analysis/${analysisId}/simulate`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        scenarioName: 'Scenario A: Online payment only',
        changedDecision: 'Use Stripe online payment only',
      });
    expect(sim.status).toBe(201);
    expect(sim.body.scenario.scenarioName).toBe('Scenario A: Online payment only');
  });

  test('Edit, save, reopen, and export project brief as PDF', async () => {
    const updateRes = await request(app)
      .put(`/api/projects/${projectId}/brief`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        projectBrief: {
          projectOverview: 'Updated overview confirmed with client.',
          customNotes: 'Signed off on Phase 1 scope.',
        },
        projectStatus: 'brief_finalized',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.projectBrief.projectOverview).toBe('Updated overview confirmed with client.');

    const reopenRes = await request(app)
      .get(`/api/projects/${projectId}/brief`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(reopenRes.status).toBe(200);
    expect(reopenRes.body.projectBrief.customNotes).toBe('Signed off on Phase 1 scope.');
    expect(reopenRes.body.projectStatus).toBe('brief_finalized');

    const pdfRes = await request(app)
      .get(`/api/projects/${projectId}/export`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
  });

  test('Forgot and reset password flow works end-to-end', async () => {
    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'alpha@briefready.test' });
    expect(forgotRes.status).toBe(200);
    expect(forgotRes.body.devResetToken).toBeTruthy();

    const resetRes = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: forgotRes.body.devResetToken, password: 'NewPassword456!' });
    expect(resetRes.status).toBe(200);

    const relogin = await request(app).post('/api/auth/login').send({
      email: 'alpha@briefready.test',
      password: 'NewPassword456!',
    });
    expect(relogin.status).toBe(200);
  });
});
