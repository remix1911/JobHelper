import { Request, Response } from 'express';
import { companyDiscoveryService } from '../services/companyDiscoveryService';
import { dbService } from '../utils/database';

export const discoveryController = {
  discover: async (req: Request, res: Response) => {
    try {
      const { keywords, industries } = req.body;
      
      const jobs = await companyDiscoveryService.discoverJobs(keywords, industries);
      
      const savedCount = jobs.length;
      for (const job of jobs) {
        dbService.addJob({
          title: job.title,
          company: job.company,
          location: job.location,
          email: job.email,
          url: job.url,
          jd: job.description + '\n' + job.requirements,
          platform: 'company_discovery',
          salary: '',
          experience: '',
          education: '',
          tags: '',
          status: 'pending',
          match_score: 0,
          hr_active: '',
          company_size: '',
          industry: ''
        });
      }
      
      res.json({ 
        message: '发现完成', 
        discovered: jobs.length,
        saved: savedCount 
      });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  getIndustries: (req: Request, res: Response) => {
    try {
      const industries = companyDiscoveryService.getIndustries();
      res.json(industries);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  getCompanies: (req: Request, res: Response) => {
    try {
      const companies = companyDiscoveryService.getCompanyDomains();
      res.json(companies);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  addCompany: (req: Request, res: Response) => {
    try {
      const { name, domain, industry } = req.body;
      
      if (!name || !domain) {
        return res.status(400).json({ error: '请提供公司名称和域名' });
      }
      
      companyDiscoveryService.addCompanyDomain({ name, domain, industry: industry || '其他' });
      res.json({ message: '公司已添加' });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  }
};
