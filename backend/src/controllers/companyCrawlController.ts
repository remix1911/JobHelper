import { Request, Response } from 'express';
import { chromium } from 'playwright';
import { CompanyCrawler } from '../crawlers/companyCrawler';
import { dbService } from '../utils/database';

export const companyCrawlController = {
  crawlCompanyJobs: async (req: Request, res: Response) => {
    try {
      const { urls } = req.body;

      if (!urls || !Array.isArray(urls) || urls.length === 0) {
        return res.status(400).json({ error: '请提供要爬取的公司招聘页面URL列表' });
      }

      const browser = await chromium.launch({
        headless: process.env.NODE_ENV === 'production',
        args: ['--no-sandbox', '--disable-gpu', '--start-maximized']
      });

      const crawler = new CompanyCrawler(browser);
      await crawler.initPage();

      const jobs = await crawler.crawlCompanyJobs(urls);
      
      for (const job of jobs) {
        dbService.addJob({
          title: job.title,
          company: job.company,
          salary: '',
          location: job.location,
          experience: '',
          education: '',
          tags: '',
          url: job.url,
          platform: 'company',
          email: job.email || '',
          jd: job.description + '\n' + job.requirements,
          company_size: '',
          industry: '',
          hr_active: 'high',
          status: 'pending',
          match_score: 0
        });
      }

      await crawler.close();
      await browser.close();

      res.json({
        success: true,
        message: `爬取完成，共找到 ${jobs.length} 个职位，其中 ${jobs.filter(j => j.email).length} 个包含邮箱`
      });
    } catch (error: any) {
      console.error('公司爬取失败:', error);
      res.status(500).json({ error: String(error) });
    }
  }
};
