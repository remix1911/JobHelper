const http = require('http');

const PORT = 3001;

const mockJobs = [
  { title: '产品经理招聘', company: '阿里巴巴', location: '杭州', email: 'hr@alibaba.com', url: 'https://careers.alibaba.com', description: '负责产品规划', requirements: '本科以上' },
  { title: '高级产品经理招聘', company: '腾讯', location: '深圳', email: 'recruit@tencent.com', url: 'https://careers.tencent.com', description: '负责核心产品策略', requirements: '5年经验' },
  { title: '产品经理招聘', company: '字节跳动', location: '北京', email: 'jobs@bytedance.com', url: 'https://jobs.bytedance.com', description: '短视频产品方向', requirements: '3年经验' },
  { title: '产品运营招聘', company: '美团', location: '北京', email: 'careers@meituan.com', url: 'https://careers.meituan.com', description: '负责产品运营', requirements: '本科以上' },
  { title: '后端开发工程师', company: '百度', location: '北京', email: 'hr@baidu.com', url: 'https://talent.baidu.com', description: '后端系统开发', requirements: 'Java经验' },
  { title: '前端开发工程师', company: '京东', location: '北京', email: 'jobs@jd.com', url: 'https://campus.jd.com', description: '前端页面开发', requirements: 'React经验' },
  { title: '数据分析师', company: '网易', location: '杭州', email: 'recruitment@netease.com', url: 'https://hr.163.com', description: '数据分析与挖掘', requirements: '统计学背景' },
  { title: 'UI设计师', company: '小米', location: '北京', email: 'hr@xiaomi.com', url: 'https://hr.xiaomi.com', description: '产品界面设计', requirements: '设计经验' },
  { title: '算法工程师', company: '华为', location: '深圳', email: 'career@huawei.com', url: 'https://career.huawei.com', description: 'AI算法研发', requirements: '博士优先' },
  { title: '产品经理招聘', company: '小红书', location: '上海', email: 'jobs@xiaohongshu.com', url: 'https://jobs.xiaohongshu.com', description: '社区产品方向', requirements: '2年经验' },
];

let savedJobs = [];
let jobIdCounter = 1;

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

  if (req.url === '/api/discovery/companies' && req.method === 'GET') {
    const companies = [
      { name: '阿里巴巴', domain: 'alibaba.com', industry: '互联网' },
      { name: '腾讯', domain: 'tencent.com', industry: '互联网' },
      { name: '百度', domain: 'baidu.com', industry: '互联网' },
      { name: '字节跳动', domain: 'bytedance.com', industry: '互联网' },
      { name: '美团', domain: 'meituan.com', industry: '互联网' },
      { name: '京东', domain: 'jd.com', industry: '电商' },
    ];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(companies));
    return;
  }

  if (req.url === '/api/discovery/discover' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      console.log('收到雷达发现请求:', body);
      try {
        const data = JSON.parse(body);
        const keywords = data.keywords || [];
        const industries = data.industries || [];
        
        console.log(`关键词: ${keywords}, 行业: ${industries}`);
        
        let filteredJobs = mockJobs;
        if (keywords && keywords.length > 0) {
          filteredJobs = mockJobs.filter(job => 
            keywords.some(keyword => 
              job.title.toLowerCase().includes(keyword.toLowerCase()) ||
              job.description.toLowerCase().includes(keyword.toLowerCase())
            )
          );
        }

        for (const job of filteredJobs) {
          const newJob = {
            id: jobIdCounter++,
            title: job.title,
            company: job.company,
            salary: '',
            location: job.location || '',
            experience: '',
            education: '',
            tags: '',
            jd: job.description + '\n' + job.requirements,
            url: job.url,
            platform: 'company_discovery',
            email: job.email || '',
            status: 'pending',
            match_score: 0,
            hr_active: '',
            company_size: '',
            industry: '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          savedJobs.push(newJob);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: '发现完成', discovered: filteredJobs.length, saved: filteredJobs.length }));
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
    res.end(JSON.stringify(savedJobs));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});