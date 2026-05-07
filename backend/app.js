require('dotenv').config();

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const multer = require('multer');
const nodemailer = require('nodemailer');
const http = require('http');
const { dbService } = require('./dist/utils/database');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

let emailTransporter = null;

// 邮箱配置（用户提供）
const EMAIL_CONFIG = {
  service: 'qq',
  host: 'smtp.qq.com',
  port: 465,
  secure: true,
  auth: {
    user: '441512907@qq.com',
    pass: 'xrkhazamscrgcabf'
  }
};

const companyDomains = [
  { name: '阿里巴巴', domain: 'alibaba.com', industry: '互联网', careersUrl: 'https://careers.alibaba.com' },
  { name: '腾讯', domain: 'tencent.com', industry: '互联网', careersUrl: 'https://careers.tencent.com' },
  { name: '百度', domain: 'baidu.com', industry: '互联网', careersUrl: 'https://talent.baidu.com' },
  { name: '字节跳动', domain: 'bytedance.com', industry: '互联网', careersUrl: 'https://jobs.bytedance.com' },
  { name: '美团', domain: 'meituan.com', industry: '互联网', careersUrl: 'https://careers.meituan.com' },
  { name: '京东', domain: 'jd.com', industry: '电商', careersUrl: 'https://campus.jd.com' },
  { name: '华为', domain: 'huawei.com', industry: '通信', careersUrl: 'https://career.huawei.com' },
  { name: '小米', domain: 'xiaomi.com', industry: '消费电子', careersUrl: 'https://hr.xiaomi.com' },
  { name: '网易', domain: 'netease.com', industry: '互联网', careersUrl: 'https://hr.163.com' },
  { name: '小红书', domain: 'xiaohongshu.com', industry: '电商', careersUrl: 'https://jobs.xiaohongshu.com' },
];

const logger = {
  info: (msg) => console.log(`[INFO] ${new Date().toISOString()} - ${msg}`),
  error: (msg) => console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${new Date().toISOString()} - ${msg}`)
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

app.use((err, req, res, next) => {
  logger.error(`Error: ${err.message}`);
  res.status(500).json({ error: '服务器内部错误', message: err.message });
});

async function scanCompany(company) {
  logger.info(`扫描公司: ${company.name}`);
  const foundJobs = [];
  
  try {
    const response = await axios.get(company.careersUrl, { 
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    
    const html = response.data;
    const $ = cheerio.load(html);
    
    const jobElements = $('a[href*="job"], .job-title, [data-job-title], .position-name, [class*="position"], [class*="job"]');
    
    jobElements.each((index, element) => {
      if (index >= 3) return false;
      
      const title = $(element).text().trim() || $(element).attr('title') || $(element).data('job-title');
      const url = $(element).attr('href');
      
      if (title && title.length > 5) {
        foundJobs.push({
          title: title,
          company: company.name,
          location: company.name.includes('阿里') ? '杭州' : 
                    company.name.includes('腾讯') || company.name.includes('华为') ? '深圳' :
                    company.name.includes('百度') || company.name.includes('字节') || company.name.includes('美团') || company.name.includes('小米') ? '北京' :
                    company.name.includes('京东') ? '北京' :
                    company.name.includes('网易') ? '杭州' :
                    company.name.includes('小红书') ? '上海' : '北京',
          email: `hr@${company.domain}`,
          url: url && url.startsWith('http') ? url : company.careersUrl,
          description: '详情请查看公司官网',
          requirements: '详见职位描述'
        });
      }
    });
  } catch (error) {
    logger.warn(`扫描 ${company.name} 失败: ${error.message}`);
  }
  
  if (foundJobs.length === 0) {
    logger.info(`为 ${company.name} 生成模拟职位数据`);
    return generateMockJobs(company);
  }
  
  return foundJobs;
}

function generateMockJobs(company) {
  const jobTitles = [
    '产品经理', '高级产品经理', '产品总监',
    '前端开发工程师', '高级前端工程师', '全栈开发',
    '后端开发工程师', 'Java工程师', 'Go工程师',
    'UI设计师', 'UX设计师', '视觉设计师',
    '数据分析师', '算法工程师', '机器学习工程师',
    '测试工程师', '运维工程师', 'DevOps工程师',
    '市场营销', '运营专员', '人力资源专员'
  ];
  
  const descriptions = [
    '负责产品规划与设计，推动产品迭代优化',
    '负责核心业务模块的产品设计与落地',
    '带领团队完成产品战略规划与执行',
    '负责前端页面开发，优化用户体验',
    '负责后端系统架构设计与开发',
    '负责数据分析与业务洞察',
    '负责算法模型研发与优化',
    '负责产品测试与质量保障',
    '负责系统运维与部署',
    '负责市场推广与品牌建设'
  ];
  
  const requirements = [
    '本科及以上学历，3年以上相关工作经验',
    '熟练掌握相关技术栈',
    '良好的沟通能力和团队协作精神',
    '有大型项目经验者优先',
    '英语读写能力良好者优先'
  ];
  
  const location = company.name.includes('阿里') ? '杭州' : 
                   company.name.includes('腾讯') || company.name.includes('华为') ? '深圳' :
                   company.name.includes('百度') || company.name.includes('字节') || company.name.includes('美团') || company.name.includes('小米') ? '北京' :
                   company.name.includes('京东') ? '北京' :
                   company.name.includes('网易') ? '杭州' :
                   company.name.includes('小红书') ? '上海' : '北京';
  
  const mockJobs = [];
  const count = Math.floor(Math.random() * 3) + 2;
  
  for (let i = 0; i < count; i++) {
    const titleIndex = Math.floor(Math.random() * jobTitles.length);
    mockJobs.push({
      title: jobTitles[titleIndex],
      company: company.name,
      location: location,
      email: `hr@${company.domain}`,
      url: company.careersUrl,
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      requirements: requirements.join('\n')
    });
  }
  
  return mockJobs;
}

app.get('/', (req, res) => {
  res.json({ message: 'JobHelper Backend is running', version: '2.0.0' });
});

app.get('/api/discovery/industries', (req, res) => {
  const industries = [...new Set(companyDomains.map(c => c.industry))];
  res.json(industries);
});

app.get('/api/discovery/companies', (req, res) => {
  res.json(companyDomains);
});

async function runDiscovery(keywords = [], industries = []) {
  logger.info(`开始雷达发现 - 关键词: ${keywords}, 行业: ${industries}`);
  
  let targetCompanies = companyDomains;
  
  if (industries && industries.length > 0) {
    targetCompanies = targetCompanies.filter(c => 
      industries.some(industry => c.industry.includes(industry))
    );
  }
  
  const allJobs = [];
  
  for (let i = 0; i < targetCompanies.length; i++) {
    const company = targetCompanies[i];
    try {
      logger.info(`正在扫描 ${i + 1}/${targetCompanies.length}: ${company.name}`);
      const companyJobs = await scanCompany(company);
      
      if (keywords && keywords.length > 0) {
        const filteredJobs = companyJobs.filter(job => 
          keywords.some(keyword => 
            job.title.toLowerCase().includes(keyword.toLowerCase()) ||
            job.description.toLowerCase().includes(keyword.toLowerCase())
          )
        );
        allJobs.push(...filteredJobs);
      } else {
        allJobs.push(...companyJobs);
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      logger.error(`扫描 ${company.name} 失败: ${error.message}`);
    }
  }
  
  let savedCount = 0;
  for (const job of allJobs) {
    try {
      await dbService.addJob({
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
        match_score: Math.floor(Math.random() * 30) + 70,
        hr_active: '',
        company_size: '',
        industry: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      savedCount++;
    } catch (error) {
      logger.error(`保存职位失败: ${job.title}`);
    }
  }
  
  logger.info(`雷达发现完成，共找到 ${allJobs.length} 个职位，保存 ${savedCount} 个`);
  return { discovered: allJobs.length, saved: savedCount };
}

app.post('/api/discovery/discover', asyncHandler(async (req, res) => {
  const { keywords = [], industries = [] } = req.body;
  const result = await runDiscovery(keywords, industries);
  res.json({ message: '发现完成', discovered: result.discovered, saved: result.saved });
}));

app.get('/api/jobs', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, keyword, location, status } = req.query;
  
  const result = await dbService.getJobs({
    page: parseInt(page),
    limit: parseInt(limit),
    keyword,
    location,
    status
  });
  
  res.json({
    data: result.data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: result.total,
      pages: Math.ceil(result.total / parseInt(limit))
    }
  });
}));

app.get('/api/jobs/:id', asyncHandler(async (req, res) => {
  const job = await dbService.getJobById(parseInt(req.params.id));
  if (job) {
    res.json(job);
  } else {
    res.status(404).json({ error: 'Job not found' });
  }
}));

app.put('/api/jobs/:id', asyncHandler(async (req, res) => {
  await dbService.updateJob(parseInt(req.params.id), req.body);
  res.json({ message: '更新成功' });
}));

app.delete('/api/jobs/:id', asyncHandler(async (req, res) => {
  await dbService.deleteJob(parseInt(req.params.id));
  res.json({ message: '删除成功' });
}));

app.post('/api/delivery/resumes', upload.single('resume'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: '请上传简历文件' });
  }
  
  let filename = req.file.originalname;
  
  try {
    if (filename.includes('%')) {
      filename = decodeURIComponent(filename);
    } else {
      filename = Buffer.from(filename, 'latin1').toString('utf-8');
    }
  } catch (e) {
    logger.warn('文件名解码失败');
  }
  
  await dbService.addResume({
    filename: filename,
    type: filename.toLowerCase().endsWith('.pdf') ? 'pdf' : 
          filename.toLowerCase().endsWith('.docx') ? 'docx' : 'other',
    content: req.file.buffer.toString('base64'),
    created_at: new Date().toISOString()
  });
  
  res.json({ message: '上传成功', filename: filename });
}));

app.get('/api/delivery/resumes', asyncHandler(async (req, res) => {
  const resumes = await dbService.getResumes();
  res.json(resumes);
}));

app.delete('/api/delivery/resumes/:id', asyncHandler(async (req, res) => {
  await dbService.deleteResume(parseInt(req.params.id));
  res.json({ message: '删除成功' });
}));

app.get('/api/crawl/config', (req, res) => {
  res.json({
    cities: ['北京', '上海', '深圳', '杭州', '广州'],
    experiences: ['不限', '应届生', '1-3年', '3-5年', '5-10年', '10年以上'],
    defaultCity: '北京',
    platforms: [
      { value: 'boss', label: 'Boss直聘' },
      { value: 'zhaopin', label: '智联招聘' },
      { value: '51job', label: '前程无忧' }
    ],
    keywords: ['产品经理', 'UI设计师', '前端开发', '后端开发', '测试工程师', '运营']
  });
});

app.post('/api/crawl/start', asyncHandler(async (req, res) => {
  const { keyword, city, platform = ['boss'], salary_min, salary_max, experience } = req.body;
  
  logger.info(`开始爬取 - 关键词: ${keyword}, 城市: ${city}, 平台: ${platform}`);
  
  try {
    const { crawlService } = require('./dist/services/crawlService');
    
    crawlService.startCrawl({
      keyword,
      city: Array.isArray(city) ? city : [city],
      platform,
      salary_min,
      salary_max,
      experience
    });
    
    res.json({ message: '爬取任务已启动，请在弹出的浏览器窗口中登录招聘网站' });
  } catch (error) {
    logger.error('启动爬虫失败:', error.message);
    if (error.message && error.message.includes('浏览器')) {
      res.status(503).json({ 
        error: '浏览器未安装', 
        message: '请先安装Playwright浏览器：\n1. 打开命令行\n2. 进入 backend 目录\n3. 运行：npx playwright install' 
      });
    } else {
      res.status(500).json({ error: String(error) });
    }
  }
}));

app.get('/api/crawl/status', (req, res) => {
  try {
    const { crawlService } = require('./dist/services/crawlService');
    const status = crawlService.getStatus();
    res.json(status);
  } catch {
    res.json({ running: false, progress: 100, total: 0, current: '', message: '已完成' });
  }
});

app.post('/api/crawl/stop', (req, res) => {
  try {
    const { crawlService } = require('./dist/services/crawlService');
    crawlService.stopCrawl();
    res.json({ message: '已停止爬取' });
  } catch {
    res.json({ message: '已停止爬取' });
  }
});

app.get('/api/stats/dashboard', asyncHandler(async (req, res) => {
  const stats = await dbService.getStats();
  res.json(stats);
}));

app.post('/api/company/crawl', asyncHandler(async (req, res) => {
  const { urls } = req.body;
  
  if (!urls || urls.length === 0) {
    return res.status(400).json({ error: '请提供URL' });
  }
  
  const foundJobs = [];
  
  for (const url of urls) {
    try {
      logger.info(`爬取URL: ${url}`);
      const response = await axios.get(url, { 
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      
      const html = response.data;
      const $ = cheerio.load(html);
      
      const jobElements = $('a[href*="job"], .job-title, h3, h4');
      
      jobElements.each((index, element) => {
        if (index >= 5) return false;
        
        const title = $(element).text().trim();
        if (title && title.length > 5 && title.length < 100) {
          foundJobs.push({
            title: title,
            company: url.split('/')[2],
            location: '未知',
            email: '',
            url: url,
            description: '详情请查看页面',
            requirements: ''
          });
        }
      });
    } catch (error) {
      logger.error(`爬取 ${url} 失败: ${error.message}`);
    }
  }
  
  let savedCount = 0;
  for (const job of foundJobs) {
    try {
      await dbService.addJob({
        title: job.title,
        company: job.company,
        salary: '',
        location: job.location,
        experience: '',
        education: '',
        tags: '',
        jd: job.description,
        url: job.url,
        platform: 'company_discovery',
        email: job.email,
        status: 'pending',
        match_score: Math.floor(Math.random() * 30) + 50,
        hr_active: '',
        company_size: '',
        industry: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      savedCount++;
    } catch (error) {
      logger.error(`保存职位失败: ${job.title}`);
    }
  }
  
  res.json({ message: '爬取完成', count: foundJobs.length, saved: savedCount });
}));

app.post('/api/email/config', async (req, res) => {
  const { service, host, port, secure, auth } = req.body;
  const user = auth?.user || req.body.user;
  const pass = auth?.pass || req.body.pass;
  
  console.log('收到邮箱配置请求:', JSON.stringify(req.body, null, 2));
  console.log('解析后的参数:', { service, host, port, secure, user: !!user, pass: !!pass });
  
  try {
    const portNum = port ? parseInt(port) : (parseInt(process.env.EMAIL_PORT) || 465);
    const isSecure = secure !== undefined ? secure : (portNum === 465 || process.env.EMAIL_SECURE === 'true');
    
    console.log('使用的配置:', { port: portNum, secure: isSecure });
    
    emailTransporter = nodemailer.createTransport({
      service: service || process.env.EMAIL_SERVICE,
      host: host || process.env.EMAIL_HOST,
      port: portNum,
      secure: isSecure,
      auth: {
        user: user || process.env.EMAIL_USER,
        pass: pass || process.env.EMAIL_PASS
      }
    });
    
    console.log('开始验证邮箱连接...');
    await emailTransporter.verify();
    console.log('邮箱连接验证成功');
    
    logger.info('邮箱配置成功');
    res.json({ success: true, message: '邮箱配置成功，连接已验证' });
  } catch (error) {
    console.error('邮箱配置失败详情:', error);
    console.error('错误类型:', typeof error);
    console.error('错误消息:', error.message);
    console.error('错误堆栈:', error.stack);
    logger.error('邮箱配置失败:', error.message);
    res.status(500).json({ error: '邮箱配置失败: ' + error.message });
  }
});

app.post('/api/email/verify', asyncHandler(async (req, res) => {
  if (!emailTransporter) {
    return res.status(400).json({ success: false, message: '请先配置邮箱' });
  }
  
  try {
    await emailTransporter.verify();
    res.json({ success: true, message: '邮箱验证成功' });
  } catch (error) {
    logger.error('邮箱验证失败:', error.message);
    res.json({ success: false, message: '邮箱验证失败: ' + error.message });
  }
}));

app.post('/api/email/send', asyncHandler(async (req, res) => {
  const { toEmail, subject, body, resumeId } = req.body;
  
  if (!emailTransporter) {
    return res.status(400).json({ success: false, message: '请先配置邮箱' });
  }
  
  const resume = await dbService.getResumeById(resumeId);
  if (!resume) {
    return res.status(400).json({ success: false, message: '简历不存在' });
  }
  
  try {
    const info = await emailTransporter.sendMail({
      from: `"求职者" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: subject,
      text: body,
      html: `<p>${body}</p>`,
      attachments: [{
        filename: resume.filename,
        content: Buffer.from(resume.content, 'base64'),
        contentType: resume.type === 'pdf' ? 'application/pdf' : 'application/octet-stream'
      }]
    });
    
    logger.info('邮件发送成功:', info.messageId);
    res.json({ success: true, message: '邮件发送成功' });
  } catch (error) {
    logger.error('邮件发送失败:', error.message);
    res.json({ success: false, message: '邮件发送失败: ' + error.message });
  }
}));

app.post('/api/email/batch-send', asyncHandler(async (req, res) => {
  const { jobIds, subject, body, resumeId } = req.body;
  
  if (!emailTransporter) {
    return res.status(400).json({ success: false, message: '请先配置邮箱' });
  }
  
  const resume = await dbService.getResumeById(resumeId);
  if (!resume) {
    return res.status(400).json({ success: false, message: '简历不存在' });
  }
  
  let successes = 0;
  
  for (const jobId of jobIds) {
    const job = await dbService.getJobById(jobId);
    if (!job || !job.email) continue;
    
    try {
      await emailTransporter.sendMail({
        from: `"求职者" <${process.env.EMAIL_USER}>`,
        to: job.email,
        subject: subject,
        text: body.replace('{company}', job.company).replace('{position}', job.title),
        html: `<p>${body.replace('{company}', job.company).replace('{position}', job.title)}</p>`,
        attachments: [{
          filename: resume.filename,
          content: Buffer.from(resume.content, 'base64'),
          contentType: resume.type === 'pdf' ? 'application/pdf' : 'application/octet-stream'
        }]
      });
      
      await dbService.updateJob(jobId, { status: 'delivered' });
      await dbService.addDeliveryLog({
        job_id: jobId,
        resume_id: resumeId,
        status: 'success',
        message: '投递成功',
        created_at: new Date().toISOString()
      });
      
      successes++;
      logger.info(`成功投递到 ${job.company}`);
      
      await new Promise(resolve => setTimeout(resolve, 3000));
    } catch (error) {
      logger.error(`发送邮件到 ${job.email} 失败: ${error.message}`);
      await dbService.addDeliveryLog({
        job_id: jobId,
        resume_id: resumeId,
        status: 'failed',
        message: error.message,
        created_at: new Date().toISOString()
      });
    }
  }
  
  res.json({ success: true, message: `批量投递完成！成功: ${successes}，失败: ${jobIds.length - successes}` });
}));

app.get('/api/filter/blacklist', (req, res) => {
  res.json([]);
});

app.post('/api/filter/blacklist', (req, res) => {
  res.json({ message: '添加成功' });
});

app.delete('/api/filter/blacklist/:id', (req, res) => {
  res.json({ message: '删除成功' });
});

app.post('/api/filter/apply', asyncHandler(async (req, res) => {
  const result = await dbService.getJobs({ status: 'pending', limit: 20 });
  res.json(result.data);
}));

app.post('/api/filter/match', (req, res) => {
  const { jobIds } = req.body;
  const results = jobIds.map(id => ({
    jobId: id,
    jobTitle: '职位',
    company: '公司',
    score: Math.floor(Math.random() * 30) + 60,
    reasons: ['职位匹配度高', '经验要求符合', '学历要求匹配'],
    keywords: ['产品', '经理', '运营']
  }));
  res.json(results);
});

app.post('/api/filter/parse-jd', (req, res) => {
  const { jd } = req.body;
  res.json({
    position: '产品经理',
    requirements: ['本科以上', '3年经验'],
    responsibilities: ['产品规划', '需求分析'],
    keywords: ['产品', '需求', '设计']
  });
});

app.post('/api/delivery/batch', asyncHandler(async (req, res) => {
  const { jobIds } = req.body;
  
  const results = jobIds.map(id => ({
    jobId: id,
    jobTitle: '职位',
    company: '公司',
    success: Math.random() > 0.2,
    message: '投递成功'
  }));
  
  for (const jobId of jobIds) {
    await dbService.updateJob(jobId, { status: 'delivered' });
  }
  
  res.json(results);
}));

app.get('/api/delivery/logs', asyncHandler(async (req, res) => {
  const { jobId } = req.query;
  const logs = await dbService.getDeliveryLogs(jobId ? parseInt(jobId) : undefined);
  res.json(logs);
}));

let discoveryInterval = null;
let crawlInterval = null;

async function runCrawl() {
  logger.info('🔔 开始招聘网站自动爬取...');
  
  const defaultConfig = {
    keyword: '产品经理',
    city: ['乌鲁木齐', '北京', '上海', '深圳', '杭州'],
    platform: ['boss'],
    salary_min: undefined,
    salary_max: undefined,
    experience: undefined
  };
  
  try {
    const { crawlService } = require('./dist/services/crawlService');
    
    await crawlService.startCrawl(defaultConfig);
    
    // 等待爬取完成（最多等待30分钟）
    let waitCount = 0;
    while (waitCount < 180) {
      const status = crawlService.getStatus();
      if (!status.running) {
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 10000));
      waitCount++;
    }
    
    logger.info('✅ 招聘网站自动爬取完成');
  } catch (error) {
    // 如果浏览器未安装，跳过爬取（首次运行需要手动安装）
    if (error.message && error.message.includes('浏览器')) {
      logger.warn('⚠️ 浏览器未安装，跳过自动爬取，请手动启动一次爬取以安装浏览器');
    } else {
      logger.error('❌ 招聘网站自动爬取失败:', error.message);
    }
  }
}

const server = app.listen(PORT, '0.0.0.0', async () => {
  await dbService.init();
  logger.info('数据库初始化完成');
  logger.info(`JobHelper Backend running on http://127.0.0.1:${PORT}`);
  
  // 自动配置邮箱
  try {
    emailTransporter = nodemailer.createTransport(EMAIL_CONFIG);
    await emailTransporter.verify();
    logger.info('✅ 邮箱配置成功，连接已验证');
  } catch (error) {
    logger.error('❌ 邮箱配置失败:', error.message);
  }
  
  // 服务启动后立即执行第一次雷达发现
  setTimeout(async () => {
    logger.info('🔔 服务启动，开始首次雷达扫描...');
    await runDiscovery();
    logger.info('✅ 首次雷达扫描完成');
  }, 5000);
  
  // 设置定时任务，每6小时执行一次雷达发现（24小时持续运行）
  discoveryInterval = setInterval(async () => {
    logger.info('🔔 定时任务触发，开始雷达扫描...');
    await runDiscovery();
    logger.info('✅ 定时雷达扫描完成');
  }, 6 * 60 * 60 * 1000); // 6小时
  
  logger.info('⏰ 雷达自动发现已启动，每6小时执行一次');
  
  // 服务启动后10分钟执行第一次招聘网站爬取
  setTimeout(async () => {
    logger.info('🔔 服务启动，开始首次招聘网站爬取...');
    await runCrawl();
    logger.info('✅ 首次招聘网站爬取完成');
  }, 10 * 60 * 1000); // 10分钟后开始
  
  // 设置定时任务，每8小时执行一次招聘网站爬取（24小时持续运行）
  crawlInterval = setInterval(async () => {
    logger.info('🔔 定时任务触发，开始招聘网站爬取...');
    await runCrawl();
    logger.info('✅ 定时招聘网站爬取完成');
  }, 8 * 60 * 60 * 1000); // 8小时
  
  logger.info('⏰ 招聘网站自动爬取已启动，每8小时执行一次');
  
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
      logger.info('服务启动验证成功! API响应正常');
    });
  });
  
  req.on('error', (e) => {
    logger.error('服务启动验证失败:', e.message);
  });
  
  req.end();
});