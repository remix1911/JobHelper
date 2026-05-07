const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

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
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});