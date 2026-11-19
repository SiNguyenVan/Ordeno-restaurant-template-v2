require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const routes = require('./routes');
const { startNgrok, stopNgrok } = require('./config/ngrok');
const { initStuartWorker, closeStuartWorker } = require('./workers/stuart.worker');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use((req, res, next) => {
  if (req.originalUrl.startsWith('/api/payu/webhook')) {
    return next();
  }
  return express.json()(req, res, next);
});
app.use('/api', routes);

const server = app.listen(PORT, async (err) => {
  if (err) {
    process.exit(1);
  }
  console.log(`[Server] Listening on http://localhost:${PORT}`);
  initStuartWorker();
  await startNgrok(PORT);
});

const shutdown = async () => {
  await closeStuartWorker();
  await stopNgrok();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

module.exports = app;
