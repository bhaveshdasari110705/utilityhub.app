const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');

async function startServer() {
  await connectDB();

  const server = app.listen(env.port, () => {
    console.log(`[UtilityHub] Server running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('[UtilityHub] Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });
}

startServer();
