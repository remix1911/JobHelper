import { Request, Response } from 'express';
import { dbService } from '../utils/database';
import ExcelJS from 'exceljs';

export const jobController = {
  getJobs: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const filters: { [key: string]: any } = { page, limit };

      if (req.query.keyword) filters.keyword = req.query.keyword;
      if (req.query.city) filters.location = req.query.city;
      if (req.query.experience) filters.experience = req.query.experience;
      if (req.query.platform) filters.platform = req.query.platform;
      if (req.query.status) filters.status = req.query.status;
      if (req.query.salary_min) filters.salary_min = parseInt(req.query.salary_min as string);
      if (req.query.salary_max) filters.salary_max = parseInt(req.query.salary_max as string);
      if (req.query.match_min) filters.match_min = parseInt(req.query.match_min as string);

      const { data: jobs, total } = await dbService.getJobs(filters);

      res.json({
        data: jobs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  getJobById: async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const job = await dbService.getJobById(id);
      
      if (!job) {
        return res.status(404).json({ error: '岗位不存在' });
      }

      res.json(job);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  updateJob: (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      dbService.updateJob(id, updates);
      res.json({ message: '更新成功' });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  deleteJob: (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      dbService.deleteJob(id);
      res.json({ message: '删除成功' });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  exportJobs: async (req: Request, res: Response) => {
    try {
      const filters: { [key: string]: any } = { page: 1, limit: 1000 };

      if (req.query.keyword) filters.keyword = req.query.keyword;
      if (req.query.city) filters.location = req.query.city;
      if (req.query.status) filters.status = req.query.status;

      const { data: jobs } = await dbService.getJobs(filters);

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('岗位列表');

      worksheet.columns = [
        { header: '职位名称', key: 'title', width: 30 },
        { header: '公司', key: 'company', width: 25 },
        { header: '薪资', key: 'salary', width: 15 },
        { header: '地点', key: 'location', width: 15 },
        { header: '经验', key: 'experience', width: 15 },
        { header: '学历', key: 'education', width: 10 },
        { header: '平台', key: 'platform', width: 15 },
        { header: '状态', key: 'status', width: 15 },
        { header: '匹配度', key: 'match_score', width: 10 },
        { header: '链接', key: 'url', width: 50 }
      ];

      jobs.forEach((job: any) => {
        worksheet.addRow({
          title: job.title,
          company: job.company,
          salary: job.salary,
          location: job.location,
          experience: job.experience,
          education: job.education,
          platform: job.platform === 'boss' ? 'Boss直聘' : job.platform === 'zhaopin' ? '智联招聘' : '前程无忧',
          status: job.status,
          match_score: job.match_score,
          url: job.url
        });
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=jobs.xlsx');

      workbook.xlsx.write(res).then(() => {
        res.end();
      }).catch(err => {
        res.status(500).json({ error: String(err) });
      });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  }
};