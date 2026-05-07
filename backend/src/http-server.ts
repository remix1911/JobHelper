import * as http from 'http';

const PORT = 3001;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'JobHelper Backend is running' }));
    return;
  }

  if (req.url === '/api/discovery/industries' && req.method === 'GET') {
    const industries = ['互联网', '电商', 'AI', '教育', '游戏', '云计算', '物流', '房产', '汽车', '新能源汽车'];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(industries));
    return;
  }

  if (req.url === '/api/discovery/discover' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
      console.log('收到发现请求:', body);
      try {
        const data = JSON.parse(body);
        const keywords = data.keywords || [];
        const industries = data.industries || [];
        
        console.log(`关键词: ${keywords}, 行业: ${industries}`);
        
        const mockJobs = [
          {
            title: '产品经理招聘',
            company: '测试公司A',
            location: '北京',
            email: 'hr@test-a.com',
            url: 'https://example.com/careers',
            description: '负责产品规划与设计',
            requirements: '本科以上，3年经验'
          },
          {
            title: '高级产品经理招聘',
            company: '测试公司B',
            location: '上海',
            email: 'recruit@test-b.com',
            url: 'https://example.org/jobs',
            description: '负责核心产品策略',
            requirements: '本科以上，5年经验'
          }
        ];

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: '发现完成', discovered: mockJobs.length, saved: mockJobs.length }));
      } catch (error) {
        console.error('处理请求失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(error) }));
      }
    });
    return;
  }

  if (req.url === '/api/jobs' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([]));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});