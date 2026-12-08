const env = require('./config/env');
const { connectDatabase } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await connectDatabase(env.mongodbUri);
    console.log(`[BriefReady] Connected to MongoDB at ${env.mongodbUri}`);
    app.listen(env.port, () => {
      console.log(`[BriefReady] Backend API listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[BriefReady] Failed to start backend server:', err.message);
    process.exit(1);
  }
}

startServer();
