const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

const env = require('./config/env');
const { connectDatabase } = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const analysisRoutes = require('./routes/analysisRoutes');

const app = express();

// Required on Vercel/reverse proxies so express-rate-limit reads X-Forwarded-For safely
app.set('trust proxy', 1);

const allowedOrigins = env.clientUrl
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiLimiter);

// Ensure DB connection for serverless invocations while failing fast if local DB isn't reachable in cloud
async function ensureDatabaseReady(req, res, next) {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  const isVercel = Boolean(process.env.VERCEL);
  const hasExplicitMongoUri = Boolean(process.env.MONGODB_URI);

  if (isVercel && !hasExplicitMongoUri) {
    return res.status(503).json({
      success: false,
      databaseUnavailable: true,
      message:
        'Database not configured for cloud deployment. Local MongoDB (127.0.0.1) is not reachable from Vercel. Set MONGODB_URI to a cloud MongoDB database to enable this feature online.',
    });
  }

  try {
    await connectDatabase(env.mongodbUri);
    return next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      databaseUnavailable: true,
      message: `Database connection unavailable: ${err.message}`,
    });
  }
}

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to BriefReady API',
    status: 'Server is running',
  });
});

app.get('/api/health', async (req, res) => {
  if (mongoose.connection.readyState !== 1 && (process.env.MONGODB_URI || !process.env.VERCEL)) {
    try {
      await connectDatabase(env.mongodbUri);
    } catch {
      // Health endpoint reports connected: false without failing
    }
  }

  res.status(200).json({
    success: true,
    service: 'briefready-backend',
    environment: env.nodeEnv,
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    database: {
      configured: Boolean(process.env.MONGODB_URI) || !process.env.VERCEL,
      connected: mongoose.connection.readyState === 1,
    },
    aiServiceConfigured: Boolean(env.aiServiceUrl),
  });
});

app.use('/api/auth', ensureDatabaseReady, authRoutes);
app.use('/api/projects', ensureDatabaseReady, projectRoutes);
app.use('/api/analysis', ensureDatabaseReady, analysisRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
});

app.use(errorHandler);

module.exports = app;
