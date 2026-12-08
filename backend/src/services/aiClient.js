const axios = require('axios');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const aiHttp = axios.create({
  baseURL: env.aiServiceUrl,
  timeout: 30000,
});

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (env.aiServiceApiKey) {
    headers['X-API-Key'] = env.aiServiceApiKey;
  }
  return headers;
}

async function analyzeWithAiService({ text, projectTitle, context, useLlm = true }) {
  try {
    const response = await aiHttp.post(
      '/analyze',
      { text, projectTitle, context, useLlm },
      { headers: buildHeaders() }
    );
    return response.data;
  } catch (err) {
    const status = err.response?.status || 503;
    const detail = err.response?.data?.detail || err.message || 'AI analysis service unavailable';
    throw new AppError(`AI analysis failed: ${detail}`, status >= 500 ? 502 : status);
  }
}

async function simulateWithAiService(payload) {
  try {
    const response = await aiHttp.post('/simulate', payload, { headers: buildHeaders() });
    return response.data;
  } catch (err) {
    const status = err.response?.status || 503;
    const detail = err.response?.data?.detail || err.message || 'AI simulator service unavailable';
    throw new AppError(`What-If simulation failed: ${detail}`, status >= 500 ? 502 : status);
  }
}

module.exports = { analyzeWithAiService, simulateWithAiService };
