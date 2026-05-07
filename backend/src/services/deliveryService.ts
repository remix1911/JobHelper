import { dbService } from '../utils/database';
import { DeliveryResult, Job } from '../types';

class DeliveryService {
  async batchDeliver(jobIds: number[], resumeId: number): Promise<DeliveryResult[]> {
    const results: DeliveryResult[] = [];

    const jobs = await Promise.all(
      jobIds.map(id => dbService.getJobById(id))
    );

    for (const job of jobs) {
      if (!job) continue;

      const result = await this.deliver(job, resumeId);
      results.push(result);
    }

    return results;
  }

  private async deliver(job: Job, resumeId: number): Promise<DeliveryResult> {
    const greeting = this.generateGreeting(job);

    if (job.email) {
      await dbService.updateJob(job.id, { status: 'delivered' });
      await dbService.addDeliveryLog({
        job_id: job.id,
        resume_id: resumeId,
        status: 'success',
        message: '已标记为投递（邮箱投递）',
        greeting
      });

      return {
        job_id: job.id,
        success: true,
        message: '已标记为投递，请通过邮箱发送简历',
        greeting
      };
    } else {
      await dbService.addDeliveryLog({
        job_id: job.id,
        resume_id: resumeId,
        status: 'failed',
        message: '该职位没有邮箱地址',
        greeting
      });

      return {
        job_id: job.id,
        success: false,
        message: '该职位没有邮箱地址，无法投递',
        greeting
      };
    }
  }

  private generateGreeting(job: Job): string {
    const greetings = [
      `您好，我对贵公司的${job.title}职位很感兴趣。我有相关的工作经验，期待能有机会进一步沟通。`,
      `您好，看到贵公司发布的${job.title}职位，非常符合我的职业规划，希望能获得面试机会。`,
      `您好，我是一名有经验的求职者，对${job.title}岗位很感兴趣，期待与您交流。`,
      `您好，关注到贵公司的${job.title}招聘信息，我的背景与岗位要求非常匹配，希望能加入团队。`
    ];

    return greetings[Math.floor(Math.random() * greetings.length)];
  }
}

export const deliveryService = new DeliveryService();