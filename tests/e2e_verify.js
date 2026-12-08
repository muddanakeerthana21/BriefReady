/**
 * Live End-to-End Integration Verification for BriefReady
 * Exercises Frontend-compatible REST API -> Express Backend -> Python AI Service -> MongoDB
 */
const assert = require('assert');

const API = process.env.API_URL || 'http://127.0.0.1:5000/api';

async function req(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json()
    : Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, data };
}

async function main() {
  const email = `e2e_${Date.now()}@briefready.dev`;
  const password = 'BriefReadyE2E_123!';

  console.log('1. Checking backend & AI health...');
  const health = await req('/health');
  assert.strictEqual(health.status, 200);

  console.log('2. Registering user...');
  const reg = await req('/auth/register', {
    method: 'POST',
    body: { name: 'E2E Tester', email, password },
  });
  assert.strictEqual(reg.status, 201);
  const token = reg.data.token;
  assert.ok(token);

  console.log('3. Submitting mandatory e-commerce client request for real AI + MongoDB analysis...');
  const analyze = await req('/analysis', {
    method: 'POST',
    token,
    body: {
      title: 'Modern E-Commerce Platform',
      clientName: 'E2E Client',
      originalRequest:
        'Build a modern e-commerce website quickly with user login and product management. Customers should be able to purchase products.',
      useLlm: false,
    },
  });
  assert.strictEqual(analyze.status, 201);
  const { project, analysis } = analyze.data;
  assert.ok(project._id);
  assert.ok(analysis._id);

  const confirmedStr = analysis.confirmedRequirements.map((r) => r.title.toLowerCase()).join(' | ');
  assert.ok(confirmedStr.includes('e-commerce'), 'Expected confirmed e-commerce website');
  assert.ok(confirmedStr.includes('login'), 'Expected confirmed user login');
  assert.ok(confirmedStr.includes('product management'), 'Expected confirmed product management');
  assert.ok(confirmedStr.includes('purchasing'), 'Expected confirmed purchasing capability');

  const vagueTerms = analysis.vagueTerms.map((v) => v.term.toLowerCase());
  assert.ok(vagueTerms.includes('modern'), 'Expected vague term modern');
  assert.ok(vagueTerms.includes('quickly'), 'Expected vague term quickly');

  const missingStr = analysis.missingRequirements.map((r) => r.title.toLowerCase()).join(' | ');
  assert.ok(missingStr.includes('pages'));
  assert.ok(missingStr.includes('payment gateway'));
  assert.ok(missingStr.includes('delivery'));
  assert.ok(missingStr.includes('deadline'));
  assert.ok(missingStr.includes('acceptance criteria'));

  console.log('4. Checking Domino Effect, Dependency Graph, Smart Questions & What-If Simulator...');
  const domino = await req(`/analysis/${analysis._id}/domino`, { token });
  assert.strictEqual(domino.status, 200);
  assert.ok(domino.data.dominoChains.length >= 3);

  const deps = await req(`/analysis/${analysis._id}/dependencies`, { token });
  assert.strictEqual(deps.status, 200);
  assert.ok(deps.data.dependencyGraph.edges.length >= 2);

  const questions = await req(`/analysis/${analysis._id}/questions`, { token });
  assert.strictEqual(questions.status, 200);
  assert.ok(questions.data.smartQuestions.length >= 4);

  const sim = await req(`/analysis/${analysis._id}/simulate`, {
    method: 'POST',
    token,
    body: {
      scenarioName: 'Scenario C: Both payment methods',
      changedDecision: 'Support both online payment via Stripe and Cash on Delivery',
    },
  });
  assert.strictEqual(sim.status, 201);
  assert.ok(sim.data.scenario.additionalTasks.length >= 1);

  console.log('5. Editing, saving, reopening, and exporting Project Brief PDF...');
  const editBrief = await req(`/projects/${project._id}/brief`, {
    method: 'PUT',
    token,
    body: {
      projectBrief: {
        projectOverview: 'Confirmed E2E Overview with Client Sign-off.',
        customNotes: 'Verified persistence after relogin.',
      },
      projectStatus: 'brief_finalized',
    },
  });
  assert.strictEqual(editBrief.status, 200);

  // Re-login to verify persistence across sessions
  const relogin = await req('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  assert.strictEqual(relogin.status, 200);
  const freshToken = relogin.data.token;

  const reopen = await req(`/projects/${project._id}/brief`, { token: freshToken });
  assert.strictEqual(reopen.status, 200);
  assert.strictEqual(reopen.data.projectBrief.projectOverview, 'Confirmed E2E Overview with Client Sign-off.');
  assert.strictEqual(reopen.data.projectBrief.customNotes, 'Verified persistence after relogin.');

  const pdfRes = await req(`/projects/${project._id}/export`, { token: freshToken });
  assert.strictEqual(pdfRes.status, 200);
  assert.ok(pdfRes.data.slice(0, 4).toString('utf8') === '%PDF', 'Expected valid %PDF header');

  console.log('6. Cleaning up test project...');
  const del = await req(`/projects/${project._id}`, { method: 'DELETE', token: freshToken });
  assert.strictEqual(del.status, 200);

  console.log('ALL E2E CHECKS PASSED!');
}

main().catch((err) => {
  console.error('E2E Verification Failed:', err);
  process.exit(1);
});
