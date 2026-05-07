import { Request, Response } from 'express';
import { emailService } from '../services/emailService';
import { emailValidationService } from '../services/emailValidationService';
import { dbService } from '../utils/database';
import { EmailConfig, EmailDeliveryConfig } from '../types';

export const emailController = {
  configure: async (req: Request, res: Response) => {
    try {
      const config: EmailConfig = req.body;
      
      console.log('收到邮件配置请求:', JSON.stringify(config, null, 2));

      if (!config.service || !config.auth || !config.auth.user || !config.auth.pass) {
        console.log('邮件配置参数不完整:', {
          hasService: !!config.service,
          hasAuth: !!config.auth,
          hasUser: !!(config.auth?.user),
          hasPass: !!(config.auth?.pass)
        });
        return res.status(400).json({ error: '请提供完整的邮件配置' });
      }

      await emailService.init(config);
      
      const isVerified = await emailService.verifyConnection();
      
      if (isVerified) {
        res.json({ success: true, message: '邮件配置成功，连接已验证' });
      } else {
        console.log('邮件连接验证失败');
        res.status(500).json({ error: '邮件配置失败，无法验证连接' });
      }
    } catch (error: any) {
      console.error('邮件配置失败:', error);
      console.error('错误详情:', error.message);
      console.error('错误堆栈:', error.stack);
      res.status(500).json({ error: String(error), message: error.message });
    }
  },

  verify: async (req: Request, res: Response) => {
    try {
      const isVerified = await emailService.verifyConnection();
      
      if (isVerified) {
        res.json({ success: true, message: '邮件连接正常' });
      } else {
        res.json({ success: false, message: '邮件连接未配置或失败' });
      }
    } catch (error: any) {
      res.json({ success: false, message: String(error) });
    }
  },

  sendResume: async (req: Request, res: Response) => {
    try {
      const { toEmail, subject, body, resumeId } = req.body;

      if (!toEmail || !subject || !body || !resumeId) {
        return res.status(400).json({ error: '请提供完整的邮件信息' });
      }

      const resume = await dbService.getResumeById(resumeId);
      if (!resume) {
        return res.status(404).json({ error: '简历不存在' });
      }

      const success = await emailService.sendResume(
        toEmail,
        subject,
        body,
        {
          filename: resume.filename,
          content: resume.content
        }
      );

      if (success) {
        res.json({ success: true, message: '邮件发送成功' });
      } else {
        res.status(500).json({ error: '邮件发送失败' });
      }
    } catch (error: any) {
      console.error('邮件发送失败:', error);
      res.status(500).json({ error: String(error) });
    }
  },

  batchSendResumes: async (req: Request, res: Response) => {
    try {
      const { jobIds, subject, body, resumeId }: { jobIds: number[], subject: string, body: string, resumeId: number } = req.body;

      if (!jobIds || jobIds.length === 0 || !subject || !body || !resumeId) {
        return res.status(400).json({ error: '请提供完整的投递信息' });
      }

      const resume = await dbService.getResumeById(resumeId);
      if (!resume) {
        return res.status(404).json({ error: '简历不存在' });
      }

      const results: any[] = [];
      let successCount = 0;
      let failCount = 0;

      for (const jobId of jobIds) {
        const job = await dbService.getJobById(jobId);
        
        if (!job || !job.email) {
          results.push({ jobId, success: false, message: '职位不存在或没有邮箱' });
          failCount++;
          continue;
        }

        const success = await emailService.sendResume(
          job.email,
          subject.replace('{职位}', job.title).replace('{公司}', job.company),
          body.replace('{职位}', job.title).replace('{公司}', job.company),
          {
            filename: resume.filename,
            content: resume.content
          }
        );

        if (success) {
          await dbService.updateJob(jobId, { status: 'delivered' });
          results.push({ jobId, success: true, message: '发送成功' });
          successCount++;
        } else {
          results.push({ jobId, success: false, message: '发送失败' });
          failCount++;
        }

        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      res.json({
        success: true,
        results,
        summary: {
          total: jobIds.length,
          success: successCount,
          fail: failCount
        }
      });
    } catch (error: any) {
      console.error('批量邮件发送失败:', error);
      res.status(500).json({ error: String(error) });
    }
  },

  validateEmail: async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: '请提供邮箱地址' });
      }

      const result = await emailValidationService.validateEmail(email);
      res.json(result);
    } catch (error: any) {
      console.error('邮箱验证失败:', error);
      res.status(500).json({ valid: false, reason: String(error), score: 0 });
    }
  },

  batchValidateEmails: async (req: Request, res: Response) => {
    try {
      const { emails } = req.body;
      
      if (!emails || !Array.isArray(emails)) {
        return res.status(400).json({ error: '请提供邮箱地址列表' });
      }

      const results = await emailValidationService.batchValidate(emails);
      res.json(results);
    } catch (error: any) {
      console.error('批量邮箱验证失败:', error);
      res.status(500).json({ error: String(error) });
    }
  },

  validateJobEmails: async (req: Request, res: Response) => {
    try {
      const result = await dbService.getJobs({});
      const jobs = result.data;
      const emails = jobs.filter((job: any) => job.email && job.email.trim() !== '').map((job: any) => job.email);
      
      const results = await emailValidationService.batchValidate(emails);
      
      const validatedJobs = jobs.map((job: any) => {
        const validation = results.find((r: any) => r.email.toLowerCase() === (job.email || '').toLowerCase());
        return {
          ...job,
          email_valid: validation?.valid || false,
          email_score: validation?.score || 0,
          email_reason: validation?.reason || ''
        };
      });

      res.json(validatedJobs);
    } catch (error: any) {
      console.error('职位邮箱验证失败:', error);
      res.status(500).json({ error: String(error) });
    }
  }
};