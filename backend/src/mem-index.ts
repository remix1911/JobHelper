import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 内存存储
interface Job {
  id: number;
  title: string;
  company: string;
  salary: string;
  location: string;
  experience: string;
  education: string;
  tags: string;
  jd: string;
  url: string;
  platform: string;
  email: string;
  status: string;
  match_score: number;
  hr_active: string;
  company_size: string;
  industry: string;
  created_at: string;
  updated_at: string;
}

let jobs: Job[] = [];
let jobIdCounter = 1;

interface CompanyInfo {
  name: string;
  domain: string;
  industry: string;
}

const companyDomains: CompanyInfo[] = [
  { name: '阿里巴巴', domain: 'alibaba.com', industry: '互联网' },
  { name: '腾讯', domain: 'tencent.com', industry: '互联网' },
  { name: '百度', domain: 'baidu.com', industry: '互联网' },
  { name: '字节跳动', domain: 'bytedance.com', industry: '互联网' },
  { name: '美团', domain: 'meituan.com', industry: '互联网' },
  { name: '京东', domain: 'jd.com', industry: '电商' },
  { name: '网易', domain: 'netease.com', industry: '互联网' },
  { name: '小米', domain: 'mi.com', industry: '硬件' },
  { name: '华为', domain: 'huawei.com', industry: '通信' },
  { name: 'OPPO', domain: 'oppo.com', industry: '硬件' },
  { name: 'vivo', domain: 'vivo.com', industry: '硬件' },
  { name: '滴滴', domain: 'didi.com', industry: '出行' },
  { name: '携程', domain: 'ctrip.com', industry: '旅游' },
  { name: '小红书', domain: 'xiaohongshu.com', industry: '社交电商' },
  { name: 'B站', domain: 'bilibili.com', industry: '视频' },
  { name: '快手', domain: 'kuaishou.com', industry: '短视频' },
  { name: '拼多多', domain: 'pinduoduo.com', industry: '电商' },
  { name: '知乎', domain: 'zhihu.com', industry: '问答' },
  { name: '豆瓣', domain: 'douban.com', industry: '社交' },
  { name: '顺丰', domain: 'sf-express.com', industry: '物流' },
  { name: '蔚来', domain: 'nio.com', industry: '新能源汽车' },
  { name: '小鹏', domain: 'xiaopeng.com', industry: '新能源汽车' },
  { name: '理想', domain: 'lixiang.com', industry: '新能源汽车' },
  { name: '比亚迪', domain: 'byd.com', industry: '新能源汽车' },
  { name: '科大讯飞', domain: 'iflytek.com', industry: 'AI' },
  { name: '阿里云', domain: 'aliyun.com', industry: '云计算' },
  { name: '腾讯云', domain: 'cloud.tencent.com', industry: '云计算' },
  { name: '华为云', domain: 'huaweicloud.com', industry: '云计算' },
  { name: '米哈游', domain: 'mihoyo.com', industry: '游戏' },
  { name: '莉莉丝', domain: 'lilithgames.com', industry: '游戏' },
];

const careerPaths = [
  '/careers',
  '/jobs',
  '/recruitment',
  '/hr',
  '/join-us',
  '/talent',
  '/about/careers',
  '/about/jobs',
  '/company/careers',
  '/company/jobs',
  '/zh-CN/careers',
  '/zh-CN/jobs',
];

const emailPatterns = [
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  /(?:招聘|hr|career|jobs|recruit)[\w.-]*@[\w.-]+\.\w+/gi,
];

function extractEmails(text: string): string[] {
  const emails: string[] = [];
  for (const pattern of emailPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      emails.push(...matches);
    }
  }
  return [...new Set(emails)];
}

function extractJobsFromPage(url: string, company: string, pageContent: string): any[] {
  const jobs: any[] = [];
  try {
    const emails = extractEmails(pageContent);
    
    const jobTitlePatterns = [
      /<h[1-6][^>]*>([^<]*招聘[^<]*)<\/h[1-6]>/gi,
      /<a[^>]*>([^<]*招聘[^<]*)<\/a>/gi,
      /<div[^>]*class="[^"]*job[^"]*"[^>]*>([^<]*?)<\/div>/gi,
      /<span[^>]*>([^<]*招聘[^<]*)<\/span>/gi,
    ];

    const foundJobs = new Set<string>();

    for (const pattern of jobTitlePatterns) {
      let match;
      while ((match = pattern.exec(pageContent)) !== null) {
        const title = match[1].trim();
        if (title.length > 2 && !foundJobs.has(title)) {
          foundJobs.add(title);
          jobs.push({
            title,
            company,
            location: '',
            email: emails.length > 0 ? emails[0] : '',
            url,
            description: '',
            requirements: ''
          });
        }
      }
    }

    if (jobs.length === 0 && emails.length > 0) {
      jobs.push({
        title: `${company} 招聘职位`,
        company,
        location: '',
        email: emails[0],
        url,
        description: '请访问官网查看具体职位',
        requirements: ''
      });
    }
  } catch (error) {
    console.error('提取职位信息失败:', error);
  }
  return jobs;
}

async function scanCompany(company: CompanyInfo): Promise<any[]> {
  const jobs: any[] = [];
  for (const path of careerPaths) {
    const urls = [
      `https://www.${company.domain}${path}`,
      `https://${company.domain}${path}`,
      `https://careers.${company.domain}`,
      `https://jobs.${company.domain}`,
    ];

    for (const url of urls) {
      try {
        console.log(`尝试访问: ${url}`);
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          },
          timeout: 8000
        });

        const pageContent = response.data;
        const pageJobs = extractJobsFromPage(url, company.name, pageContent);
        jobs.push(...pageJobs);

        await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 100));
      } catch (error: any) {
        console.log(`访问错误: ${url} - ${error.message || '未知错误'}`);
        continue;
      }
    }
  }
  return jobs;
}

// 首页
app.get('/', (req, res) => {
  res.json({ message: 'JobHelper Backend is running' });
});

// 雷达发现接口
app.post('/api/discovery/discover', async (req, res) => {
  console.log('收到雷达发现请求:', req.body);
  try {
    const { keywords, industries } = req.body;
    const allJobs: any[] = [];
    
    let targetCompanies = companyDomains;
    if (industries && industries.length > 0) {
      targetCompanies = targetCompanies.filter(c => 
        industries.some((industry: string) => c.industry.includes(industry))
      );
    }

    console.log(`准备扫描 ${targetCompanies.length} 家公司`);

    for (let i = 0; i < targetCompanies.length; i++) {
      const company = targetCompanies[i];
      try {
        console.log(`正在扫描 ${i + 1}/${targetCompanies.length}: ${company.name}`);
        const jobs = await scanCompany(company);
        
        if (keywords && keywords.length > 0) {
          const filteredJobs = jobs.filter(job => 
            keywords.some((keyword: string) => 
              job.title.toLowerCase().includes(keyword.toLowerCase()) ||
              (job.description && job.description.toLowerCase().includes(keyword.toLowerCase()))
            )
          );
          allJobs.push(...filteredJobs);
        } else {
          allJobs.push(...jobs);
        }
        
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 200));
      } catch (error) {
        console.error(`扫描 ${company.name} 失败:`, error);
      }
    }

    // 保存到内存
    for (const job of allJobs) {
      const newJob: Job = {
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
      jobs.push(newJob);
    }

    console.log(`发现完成，共找到 ${allJobs.length} 个职位`);
    res.json({ message: '发现完成', discovered: allJobs.length, saved: allJobs.length });
  } catch (error) {
    console.error('雷达发现失败:', error);
    res.status(500).json({ error: String(error) });
  }
});

// 获取行业列表
app.get('/api/discovery/industries', (req, res) => {
  const industries = [...new Set(companyDomains.map(c => c.industry))];
  res.json(industries);
});

// 获取公司列表
app.get('/api/discovery/companies', (req, res) => {
  res.json(companyDomains);
});

// 获取职位列表
app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});