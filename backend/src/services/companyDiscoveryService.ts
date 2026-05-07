import { CompanyJob } from '../types';
import axios from 'axios';

export interface CompanyInfo {
  name: string;
  domain: string;
  industry: string;
}

export class CompanyDiscoveryService {
  private companyDomains: CompanyInfo[] = [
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
    { name: '猿辅导', domain: 'yuanfudao.com', industry: '教育' },
    { name: '学而思', domain: 'xueersi.com', industry: '教育' },
    { name: '作业帮', domain: 'zuoyebang.com', industry: '教育' },
    { name: '马蜂窝', domain: 'mafengwo.cn', industry: '旅游' },
    { name: '穷游', domain: 'qyer.com', industry: '旅游' },
    { name: '飞猪', domain: 'fliggy.com', industry: '旅游' },
    { name: '途牛', domain: 'tuniu.com', industry: '旅游' },
    { name: '去哪儿', domain: 'qunar.com', industry: '旅游' },
    { name: '唯品会', domain: 'vip.com', industry: '电商' },
    { name: '商汤科技', domain: 'senseauto.com', industry: 'AI' },
    { name: '旷视科技', domain: 'megvii.com', industry: 'AI' },
    { name: '地平线', domain: 'horizon.ai', industry: 'AI' },
    { name: '寒武纪', domain: 'cambricon.com', industry: 'AI' },
    { name: '泡泡玛特', domain: 'popmart.com', industry: '潮玩' },
    { name: '完美世界', domain: 'wanmei.com', industry: '游戏' },
    { name: '网易有道', domain: 'youdao.com', industry: '教育' },
    { name: '慕课网', domain: 'imooc.com', industry: '教育' },
    { name: '极客时间', domain: 'time.geekbang.org', industry: '教育' },
    { name: '腾讯课堂', domain: 'ke.qq.com', industry: '教育' },
    { name: '网易云课堂', domain: 'study.163.com', industry: '教育' },
    { name: '阿里云大学', domain: 'edu.aliyun.com', industry: '教育' },
    { name: '大众点评', domain: 'dianping.com', industry: '本地生活' },
    { name: '饿了么', domain: 'ele.me', industry: '外卖' },
    { name: '菜鸟', domain: 'cainiao.com', industry: '物流' },
    { name: '贝壳找房', domain: 'ke.com', industry: '房产' },
    { name: '链家', domain: 'lianjia.com', industry: '房产' },
    { name: '汽车之家', domain: 'autohome.com.cn', industry: '汽车' },
    { name: '懂车帝', domain: 'dongchedi.com', industry: '汽车' },
    { name: '特斯拉中国', domain: 'tesla.com', industry: '新能源汽车' },
    { name: '哪吒汽车', domain: 'hozonauto.com', industry: '新能源汽车' },
    { name: '零跑汽车', domain: 'leapmotor.com', industry: '新能源汽车' },
    { name: '京东物流', domain: 'jdlogistics.com', industry: '物流' },
    { name: '达达', domain: 'dada.cn', industry: '配送' },
    { name: '极兔', domain: 'jtexpress.com', industry: '物流' },
    { name: '圆通', domain: 'yto.net', industry: '物流' },
    { name: '中通', domain: 'zto.com', industry: '物流' },
    { name: '申通', domain: 'sto.cn', industry: '物流' },
    { name: '韵达', domain: 'yunda.com', industry: '物流' },
    { name: '德邦', domain: 'deppon.com', industry: '物流' },
    { name: '满帮', domain: 'manbang.com', industry: '货运' },
    { name: '货拉拉', domain: 'huolala.com', industry: '货运' },
    { name: '自如', domain: 'ziroom.com', industry: '房产' },
    { name: '安居客', domain: 'anjuke.com', industry: '房产' },
    { name: '房天下', domain: '100fang.com', industry: '房产' },
    { name: '乐居', domain: 'leju.com', industry: '房产' },
    { name: '瓜子二手车', domain: 'guazi.com', industry: '二手车' },
    { name: '优信', domain: 'uxin.com', industry: '二手车' },
    { name: '人人车', domain: 'renrenche.com', industry: '二手车' },
    { name: '易车', domain: 'yiche.com', industry: '汽车' },
    { name: '太平洋汽车网', domain: 'pcauto.com.cn', industry: '汽车' },
    { name: '威马汽车', domain: 'wmotor.com', industry: '新能源汽车' },
    { name: '天际汽车', domain: 'enovate.cn', industry: '新能源汽车' },
    { name: '爱驰汽车', domain: 'aiways.com', industry: '新能源汽车' },
    { name: '依图科技', domain: 'yitu.com', industry: 'AI' },
    { name: '京东科技', domain: 'jdtech.com', industry: '科技' },
    { name: '三七互娱', domain: '37.com', industry: '游戏' },
    { name: '吉比特', domain: 'g-bits.com', industry: '游戏' },
    { name: '巨人网络', domain: 'ztgame.com', industry: '游戏' },
    { name: '游族网络', domain: 'youzu.com', industry: '游戏' },
    { name: '心动网络', domain: 'xd.com', industry: '游戏' },
    { name: '掌门教育', domain: 'zhangmen.com', industry: '教育' },
    { name: '火花思维', domain: 'huohua.cn', industry: '教育' },
    { name: '核桃编程', domain: 'hetao101.com', industry: '教育' },
    { name: '编程猫', domain: 'codemao.cn', industry: '教育' },
    { name: '开课吧', domain: 'kaikeba.com', industry: '教育' },
    { name: '三节课', domain: 'sanjieke.com', industry: '教育' },
    { name: '混沌学园', domain: 'hundun.cn', industry: '教育' },
    { name: '得到', domain: 'dedao.cn', industry: '知识' },
    { name: '知识星球', domain: 'zsxq.com', industry: '知识' },
    { name: '同程旅行', domain: 'ly.com', industry: '旅游' },
    { name: '同程艺龙', domain: 'ly.com', industry: '旅游' },
    { name: '金山云', domain: 'kingsoft.com', industry: '云计算' },
    { name: '美团外卖', domain: 'waimai.meituan.com', industry: '外卖' },
    { name: '房多多', domain: 'fangdd.com', industry: '房产' },
    { name: '悟空找房', domain: 'wukong.com', industry: '房产' },
    { name: '快狗打车', domain: 'kuaigou.com', industry: '货运' },
  ];

  private careerPaths = [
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
    '/cn/careers',
    '/cn/jobs',
  ];

  private userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:122.0) Gecko/20100101 Firefox/122.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  ];

  private emailPatterns = [
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    /(?:招聘|hr|career|jobs|recruit)[\w.-]*@[\w.-]+\.\w+/gi,
  ];

  private getRandomUserAgent(): string {
    return this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
  }

  private async fetchWithRetry(url: string, maxRetries: number = 3, delayMs: number = 1000): Promise<any> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await axios.get(url, {
          headers: {
            'User-Agent': this.getRandomUserAgent(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Cache-Control': 'no-cache',
          },
          timeout: 10000
        });
      } catch (error: any) {
        lastError = error;
        console.log(`请求失败 (尝试 ${attempt}/${maxRetries}): ${url} - ${error.message || '未知错误'}`);

        if (attempt < maxRetries) {
          const waitTime = delayMs * attempt + Math.random() * 1000;
          await this.delay(waitTime, waitTime + 500);
        }
      }
    }

    throw lastError || new Error(`请求失败，已重试 ${maxRetries} 次`);
  }

  async discoverJobs(keywords?: string[], industries?: string[]): Promise<CompanyJob[]> {
    console.log('开始发现职位...');
    const allJobs: CompanyJob[] = [];
    
    let targetCompanies = this.companyDomains;
    
    if (industries && industries.length > 0) {
      targetCompanies = targetCompanies.filter(c => 
        industries.some(industry => c.industry.includes(industry))
      );
    }

    console.log(`准备扫描 ${targetCompanies.length} 家公司`);

    for (let i = 0; i < targetCompanies.length; i++) {
      const company = targetCompanies[i];
      try {
        console.log(`正在扫描 ${i + 1}/${targetCompanies.length}: ${company.name}`);
        const jobs = await this.scanCompany(company);
        
        if (keywords && keywords.length > 0) {
          const filteredJobs = jobs.filter(job => 
            keywords.some(keyword => 
              job.title.toLowerCase().includes(keyword.toLowerCase()) ||
              job.description.toLowerCase().includes(keyword.toLowerCase())
            )
          );
          allJobs.push(...filteredJobs);
        } else {
          allJobs.push(...jobs);
        }
        
        await this.delay(300, 500);
      } catch (error) {
        console.error(`扫描 ${company.name} 失败:`, error);
      }
    }

    console.log(`发现完成，共找到 ${allJobs.length} 个职位`);
    return allJobs;
  }

  private async scanCompany(company: CompanyInfo): Promise<CompanyJob[]> {
    const jobs: CompanyJob[] = [];

    for (const path of this.careerPaths) {
      const urls = [
        `https://www.${company.domain}${path}`,
        `https://${company.domain}${path}`,
        `https://careers.${company.domain}`,
        `https://jobs.${company.domain}`,
      ];

      for (const url of urls) {
        try {
          console.log(`尝试访问: ${url}`);

          const response = await this.fetchWithRetry(url);
          const pageContent = response.data;
          const pageJobs = this.extractJobsFromPage(url, company.name, pageContent);
          jobs.push(...pageJobs);

          await this.delay(200, 300);
        } catch (error: any) {
          console.log(`访问错误: ${url} - ${error.message || '未知错误'}`);
          continue;
        }
      }
    }

    return jobs;
  }

  private extractJobsFromPage(url: string, company: string, pageContent: string): CompanyJob[] {
    const jobs: CompanyJob[] = [];

    try {
      const emails = this.extractEmails(pageContent);
      
      const jobTitlePatterns = [
        /<h[1-6][^>]*>([^<]*招聘[^<]*)<\/h[1-6]>/gi,
        /<a[^>]*>([^<]*招聘[^<]*)<\/a>/gi,
        /<div[^>]*class="[^"]*job[^"]*"[^>]*>([^<]*?)<\/div>/gi,
        /<span[^>]*>([^<]*招聘[^<]*)<\/span>/gi,
      ];

      const foundJobs: Set<string> = new Set();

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

  private extractEmails(text: string): string[] {
    const emails: string[] = [];
    
    for (const pattern of this.emailPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        emails.push(...matches);
      }
    }
    
    return [...new Set(emails)];
  }

  private delay(min: number, max: number): Promise<void> {
    const ms = Math.random() * (max - min) + min;
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getCompanyDomains(): CompanyInfo[] {
    return this.companyDomains;
  }

  addCompanyDomain(company: CompanyInfo) {
    if (!this.companyDomains.find(c => c.domain === company.domain)) {
      this.companyDomains.push(company);
    }
  }

  getIndustries(): string[] {
    const industries = [...new Set(this.companyDomains.map(c => c.industry))];
    return industries;
  }
}

export const companyDiscoveryService = new CompanyDiscoveryService();