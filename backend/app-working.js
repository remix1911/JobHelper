const express = require('express');
const cors = require('cors');
const http = require('http');
const app = express();
const PORT = 3002;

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

const server = app.listen(PORT, '0.0.0.0', async () => {
  console.log(`JobHelper Backend running on http://127.0.0.1:${PORT}`);
  
  // 启动后立即进行内部测试
  const options = {
    hostname: '127.0.0.1',
    port: PORT,
    path: '/api/stats/dashboard',
    method: 'GET'
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      console.log('内部测试成功! API响应:', data);
    });
  });
  
  req.on('error', (e) => {
    console.error('内部测试失败:', e.message);
  });
  
  req.end();
});