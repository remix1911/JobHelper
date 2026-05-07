import { Request, Response } from 'express';
import { dbService } from '../utils/database';
import { aiMatchService } from '../services/aiMatchService';
import { FilterOptions, Job } from '../types';

export const filterController = {
  getBlacklist: async (req: Request, res: Response) => {
    try {
      const items = await dbService.getBlacklist();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  addBlacklistItem: async (req: Request, res: Response) => {
    try {
      const { type, value } = req.body;
      
      if (!type || !value) {
        return res.status(400).json({ error: '缺少必填参数' });
      }

      await dbService.addBlacklistItem({ type, value });
      res.json({ message: '添加成功' });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  deleteBlacklistItem: async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await dbService.deleteBlacklistItem(id);
      res.json({ message: '删除成功' });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  applyFilter: async (req: Request, res: Response) => {
    try {
      const options: FilterOptions = req.body;
      const filters: { [key: string]: any } = {};

      if (options.salary_min) filters.salary_min = options.salary_min;
      if (options.salary_max) filters.salary_max = options.salary_max;
      if (options.city) filters.location = options.city;
      if (options.experience) filters.experience = options.experience;
      if (options.company_size) filters.company_size = options.company_size;
      if (options.industry) filters.industry = options.industry;
      if (options.hr_active) filters.hr_active = options.hr_active;
      if (options.match_min) filters.match_min = options.match_min;

      const result = await dbService.getJobs(filters);
      let jobs = result.data;

      if (options.company) {
        const company = options.company.toLowerCase();
        jobs = jobs.filter((job: any) => job.company.toLowerCase().includes(company));
      }

      if (options.keyword) {
        const keyword = options.keyword.toLowerCase();
        jobs = jobs.filter((job: any) => 
          job.title.toLowerCase().includes(keyword) || 
          job.jd.toLowerCase().includes(keyword)
        );
      }

      if (options.has_email) {
        jobs = jobs.filter((job: any) => job.email && job.email.trim() !== '');
      }

      if (options.blacklist_enabled) {
        const blacklist = await dbService.getBlacklist();
        const companyBlacklist = blacklist.filter((item: any) => item.type === 'company').map((item: any) => item.value);
        const keywordBlacklist = blacklist.filter((item: any) => item.type === 'keyword').map((item: any) => item.value);

        jobs = jobs.filter((job: any) => {
          const hasBlacklistedCompany = companyBlacklist.some((company: string) => 
            job.company.toLowerCase().includes(company.toLowerCase())
          );
          const hasBlacklistedKeyword = keywordBlacklist.some((keyword: string) => 
            job.title.toLowerCase().includes(keyword.toLowerCase()) || 
            job.company.toLowerCase().includes(keyword.toLowerCase())
          );
          return !hasBlacklistedCompany && !hasBlacklistedKeyword;
        });
      }

      jobs.sort((a: any, b: any) => (b.match_score || 0) - (a.match_score || 0));

      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  analyzeMatch: async (req: Request, res: Response) => {
    try {
      const { jobIds, resumeContent } = req.body;

      if (!jobIds || !Array.isArray(jobIds)) {
        return res.status(400).json({ error: '缺少岗位ID列表' });
      }

      const jobs: Job[] = [];
      for (const id of jobIds) {
        const job = await dbService.getJobById(id);
        if (job) jobs.push(job);
      }

      const results = await aiMatchService.batchAnalyze(jobs, resumeContent);

      for (const result of results) {
        await dbService.updateJob(result.job_id, { match_score: result.score });
      }

      res.json(results);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  parseJD: (req: Request, res: Response) => {
    try {
      const { jd } = req.body;
      const parsed = aiMatchService.parseJD(jd);
      res.json(parsed);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  }
};