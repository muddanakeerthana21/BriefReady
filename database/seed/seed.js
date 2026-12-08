const path = require('path');
const { createRequire } = require('module');
const backendRequire = createRequire(path.resolve(__dirname, '../../backend/package.json'));

const bcrypt = backendRequire('bcryptjs');
const mongoose = backendRequire('mongoose');
const dotenv = backendRequire('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../backend/.env') });

const User = require('../../backend/src/models/User');
const Project = require('../../backend/src/models/Project');
const Analysis = require('../../backend/src/models/Analysis');
const Decision = require('../../backend/src/models/Decision');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/briefready';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding:', uri);

  const demoEmail = 'alex@briefready.dev';
  let user = await User.findOne({ email: demoEmail });
  if (!user) {
    const passwordHash = await bcrypt.hash('BriefReady123!', 12);
    user = await User.create({
      name: 'Alex Rivera',
      email: demoEmail,
      passwordHash,
      profile: {
        role: 'Lead Full-Stack Architect',
        company: 'Northstar Studio',
        bio: 'Turning ambiguous client briefs into scoped engineering plans.',
      },
    });
  }

  const existingProject = await Project.findOne({ userId: user._id, title: 'Modern E-Commerce Storefront' });
  if (!existingProject) {
    const project = await Project.create({
      userId: user._id,
      title: 'Modern E-Commerce Storefront',
      clientName: 'Vanguard Retail Co.',
      originalRequest:
        'Build a modern e-commerce website quickly with user login and product management. Customers should be able to purchase products.',
      projectStatus: 'analyzed',
      projectBrief: {
        projectOverview:
          'E-commerce storefront supporting authenticated users, product catalog management, and online customer purchasing.',
        projectObjectives: [
          'Deliver e-commerce website storefront.',
          'Deliver user login and authentication.',
          'Deliver product management and customer purchasing capability.',
        ],
        confirmedRequirements: [
          'E-commerce website — Evidence: "Build a modern e-commerce website quickly with user login and product management."',
          'User login and authentication — Evidence: "with user login"',
          'Product management — Evidence: "and product management"',
          'Customer purchasing capability — Evidence: "Customers should be able to purchase products."',
        ],
        unclearRequirements: [
          "Unclear expectation: 'modern' [To be confirmed]",
          "Unclear expectation: 'quickly' [To be confirmed]",
        ],
        missingInformation: [
          'Exact website pages and sitemap [To be confirmed]',
          'Payment gateway details [To be confirmed]',
          'Delivery and shipping arrangements [To be confirmed]',
          'Concrete project deadline and milestones [To be confirmed]',
          'Acceptance criteria and definition of completion [To be confirmed]',
        ],
        deliverables: [
          'E-commerce website (deliverable) — Confirmed',
          'User login and authentication (feature) — Confirmed',
          'Product management (feature) — Confirmed',
          'Customer purchasing capability (functionality) — Confirmed',
          'Payment gateway details (To be confirmed)',
        ],
        constraints: ['Non-functional, budget, and platform constraints: To be confirmed.'],
        responsibilities: ['Client vs. development team responsibilities: To be confirmed.'],
        dependencies: ['Payment Gateway Details -> Payment Architecture & Checkout Integration (Unresolved)'],
        risksAndImpacts: ['[CRITICAL] Payment gateway details: Payment architecture cannot be finalised.'],
        clarificationQuestions: ['[CRITICAL] Which payment gateways should be supported (e.g., Stripe, PayPal, Razorpay, or Cash on Delivery)?'],
        definitionOfDone: ['Users can register/log in with validated credentials. Payment & shipping acceptance rules: To be confirmed.'],
        lastEditedAt: new Date(),
      },
    });

    const analysis = await Analysis.create({
      projectId: project._id,
      userId: user._id,
      projectDomain: 'ecommerce',
      summary: 'Identified 4 confirmed requirements, 3 unclear items, and 7 missing categories. Indicative completeness score is 42/100.',
      completenessScore: 42,
      analysisSource: 'rule-based-fallback',
      llmFallbackReason: 'Seeded baseline analysis.',
      confirmedRequirements: [
        {
          id: 'req_c_ecom',
          title: 'E-commerce website',
          description: 'Web-based e-commerce storefront platform.',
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
          description: 'User authentication and login capability.',
          category: 'Authentication & Users',
          status: 'confirmed',
          evidence: 'Build a modern e-commerce website quickly with user login and product management.',
          confidence: 0.92,
          sourceType: 'explicit_client',
          approved: true,
        },
      ],
      unclearRequirements: [
        {
          id: 'req_u_modern',
          title: "Unclear expectation: 'modern'",
          description: 'Subjective aesthetic term without reference sites.',
          category: 'Design & Quality Expectations',
          status: 'unclear',
          evidence: 'Build a modern e-commerce website quickly with user login and product management.',
          confidence: 0.85,
          sourceType: 'explicit_client',
          approved: false,
        },
      ],
      missingRequirements: [
        {
          id: 'req_m_payment',
          title: 'Payment gateway details',
          description: 'Supported payment providers, currencies, and refund rules are missing.',
          category: 'Checkout & Payments',
          status: 'missing',
          evidence: 'Not stated in original client message',
          confidence: 0.92,
          sourceType: 'ai_interpretation',
          approved: false,
        },
      ],
      completeness: { score: 42, maxScore: 100 },
    });

    project.latestAnalysisId = analysis._id;
    await project.save();

    await Decision.create({
      projectId: project._id,
      userId: user._id,
      requirementId: 'req_c_ecom',
      requirementTitle: 'E-commerce website',
      oldValue: 'Draft',
      newValue: 'Confirmed baseline deliverable',
      previousStatus: 'draft',
      newStatus: 'confirmed',
      decisionStatus: 'confirmed',
      notes: 'Seeded initial project baseline.',
    });
  }

  console.log('Seed complete! Demo login: alex@briefready.dev / BriefReady123!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
