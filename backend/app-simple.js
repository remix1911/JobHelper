require('dotenv').config();

process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
});

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const logger = {
  info: (msg) => console.log(`[INFO] ${new Date().toISOString()} - ${msg}`),
  error: (msg) => console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${new Date().toISOString()} - ${msg}`)
};

app.get('/', (req, res) => {
  res.json({ message: 'JobHelper Backend is running', version: '2.0.0' });
});

app.get('/api/stats/dashboard', (req, res) => {
  res.json({
    today_crawled: 0,
    pending_count: 0,
    delivered_count: 0,
    interview_count: 0,
    today_delivered: 0
  });
});

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`JobHelper Backend running on http://127.0.0.1:${PORT}`);
});