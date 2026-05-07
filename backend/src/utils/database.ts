import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(__dirname, '../../data');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');
const RESUMES_FILE = path.join(DATA_DIR, 'resumes.json');
const LOGS_FILE = path.join(DATA_DIR, 'logs.json');
const BLACKLIST_FILE = path.join(DATA_DIR, 'blacklist.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const loadData = (filepath: string) => {
  if (!fs.existsSync(filepath)) return [];
  try {
    const data = fs.readFileSync(filepath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const saveData = (filepath: string, data: any) => {
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
};

export const dbService = {
  async init() {
    return Promise.resolve();
  },

  async addJob(job: any) {
    const jobs = loadData(JOBS_FILE);
    const newId = jobs.length > 0 ? Math.max(...jobs.map((j: any) => j.id)) + 1 : 1;
    const newJob = { ...job, id: newId };
    jobs.push(newJob);
    saveData(JOBS_FILE, jobs);
    return newId;
  },

  async getJobs(filters: any = {}) {
    let jobs = loadData(JOBS_FILE);

    if (filters.keyword) {
      jobs = jobs.filter((job: any) =>
        job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.company.toLowerCase().includes(filters.keyword.toLowerCase())
      );
    }
    if (filters.location) {
      jobs = jobs.filter((job: any) => job.location === filters.location);
    }
    if (filters.status) {
      jobs = jobs.filter((job: any) => job.status === filters.status);
    }

    // 排序：先按匹配度降序，再按创建时间降序
    jobs.sort((a: any, b: any) => {
      // 先比较匹配度
      if (b.match_score !== a.match_score) {
        return b.match_score - a.match_score;
      }
      // 如果匹配度相同，按创建时间排序（最新的排前面）
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const total = jobs.length;
    if (filters.page && filters.limit) {
      const start = (filters.page - 1) * filters.limit;
      jobs = jobs.slice(start, start + filters.limit);
    }

    return { data: jobs, total };
  },

  async getJobById(id: number) {
    const jobs = loadData(JOBS_FILE);
    return jobs.find((job: any) => job.id === id) || null;
  },

  async updateJob(id: number, updates: any) {
    const jobs = loadData(JOBS_FILE);
    const index = jobs.findIndex((job: any) => job.id === id);
    if (index !== -1) {
      jobs[index] = { ...jobs[index], ...updates, updated_at: new Date().toISOString() };
      saveData(JOBS_FILE, jobs);
    }
  },

  async deleteJob(id: number) {
    const jobs = loadData(JOBS_FILE);
    const filtered = jobs.filter((job: any) => job.id !== id);
    saveData(JOBS_FILE, filtered);
  },

  async addResume(resume: any) {
    const resumes = loadData(RESUMES_FILE);
    const newId = resumes.length > 0 ? Math.max(...resumes.map((r: any) => r.id)) + 1 : 1;
    const newResume = { ...resume, id: newId };
    resumes.push(newResume);
    saveData(RESUMES_FILE, resumes);
    return newId;
  },

  async getResumes() {
    return loadData(RESUMES_FILE);
  },

  async getResumeById(id: number) {
    const resumes = loadData(RESUMES_FILE);
    return resumes.find((resume: any) => resume.id === id) || null;
  },

  async deleteResume(id: number) {
    const resumes = loadData(RESUMES_FILE);
    const filtered = resumes.filter((resume: any) => resume.id !== id);
    saveData(RESUMES_FILE, filtered);
  },

  async addDeliveryLog(log: any) {
    const logs = loadData(LOGS_FILE);
    const newId = logs.length > 0 ? Math.max(...logs.map((l: any) => l.id)) + 1 : 1;
    const newLog = { ...log, id: newId };
    logs.push(newLog);
    saveData(LOGS_FILE, logs);
    return newId;
  },

  async getDeliveryLogs(jobId?: number) {
    const logs = loadData(LOGS_FILE);
    if (jobId) {
      return logs.filter((log: any) => log.job_id === jobId);
    }
    return logs.slice(0, 100);
  },

  async getStats() {
    const jobs = loadData(JOBS_FILE);
    const today = new Date().toISOString().split('T')[0];

    return {
      today_crawled: jobs.filter((job: any) => job.created_at.startsWith(today)).length,
      pending_count: jobs.filter((job: any) => job.status === 'pending').length,
      delivered_count: jobs.filter((job: any) => job.status === 'delivered').length,
      interview_count: jobs.filter((job: any) => job.status === 'interview').length,
      today_delivered: 0
    };
  },

  async getBlacklist() {
    return loadData(BLACKLIST_FILE);
  },

  async addBlacklistItem(item: any) {
    const items = loadData(BLACKLIST_FILE);
    const newId = items.length > 0 ? Math.max(...items.map((i: any) => i.id)) + 1 : 1;
    const newItem = { ...item, id: newId, created_at: new Date().toISOString() };
    items.push(newItem);
    saveData(BLACKLIST_FILE, items);
    return newId;
  },

  async deleteBlacklistItem(id: number) {
    const items = loadData(BLACKLIST_FILE);
    const filtered = items.filter((item: any) => item.id !== id);
    saveData(BLACKLIST_FILE, filtered);
  }
};