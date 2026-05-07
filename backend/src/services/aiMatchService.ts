import { Job, MatchResult } from '../types';

class AIMatchService {
  private keywords: { [key: string]: string[] } = {
    '产品经理': ['产品', 'PM', '需求', '用户', '设计', '迭代', '原型', '数据分析'],
    'UI设计师': ['UI', '设计', '界面', '交互', 'Figma', 'Sketch', '视觉', '体验'],
    '前端开发': ['前端', 'React', 'Vue', 'JavaScript', 'TypeScript', 'CSS', 'HTML'],
    '后端开发': ['后端', 'Java', 'Python', 'Node', '数据库', 'API', '架构'],
    '测试工程师': ['测试', '自动化', 'QA', 'Bug', '性能', '安全'],
    '运营': ['运营', '用户增长', '活动', '内容', '数据运营', '社群']
  };

  async analyzeMatch(job: Job, resumeContent?: string): Promise<MatchResult> {
    let score = 0;
    let analysis = '';
    const jobKeywords = this.extractKeywords(job.title, job.jd);
    
    const resumeKeywords = resumeContent ? this.extractKeywords('', resumeContent) : [
      '产品', '需求', '用户', '设计', '项目', '团队', '经验', '负责'
    ];

    const matchedKeywords = jobKeywords.filter(k => resumeKeywords.includes(k));
    const matchPercentage = jobKeywords.length > 0 
      ? (matchedKeywords.length / jobKeywords.length) * 100 
      : 50;

    score = Math.round(matchPercentage);

    if (score >= 70) {
      analysis = `高匹配度（${score}%）：您的技能与该岗位高度匹配，建议优先投递。\n匹配关键词：${matchedKeywords.join('、')}`;
    } else if (score >= 40) {
      analysis = `中匹配度（${score}%）：您的技能与该岗位有一定匹配度，可以投递尝试。\n匹配关键词：${matchedKeywords.join('、')}`;
    } else {
      analysis = `低匹配度（${score}%）：您的技能与该岗位匹配度较低，建议谨慎投递。\n匹配关键词：${matchedKeywords.join('、')}`;
    }

    return {
      job_id: job.id,
      score,
      level: score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low',
      analysis
    };
  }

  async batchAnalyze(jobs: Job[], resumeContent?: string): Promise<MatchResult[]> {
    return Promise.all(
      jobs.map(job => this.analyzeMatch(job, resumeContent))
    );
  }

  private extractKeywords(title: string, jd: string): string[] {
    const allText = `${title} ${jd}`;
    const foundKeywords: string[] = [];

    for (const [, keywords] of Object.entries(this.keywords)) {
      for (const keyword of keywords) {
        if (allText.includes(keyword) && !foundKeywords.includes(keyword)) {
          foundKeywords.push(keyword);
        }
      }
    }

    return foundKeywords;
  }

  parseJD(jd: string): { [key: string]: string[] } {
    const lines = jd.split('\n').map(line => line.trim()).filter(line => line);
    
    const responsibilities: string[] = [];
    const requirements: string[] = [];
    const skills: string[] = [];
    const risks: string[] = [];

    let currentSection = 'responsibilities';

    for (const line of lines) {
      if (line.includes('职责') || line.includes('工作内容')) {
        currentSection = 'responsibilities';
        continue;
      }
      if (line.includes('要求') || line.includes('任职')) {
        currentSection = 'requirements';
        continue;
      }
      if (line.includes('技能')) {
        currentSection = 'skills';
        continue;
      }

      if (line.includes('加班') || line.includes('996') || line.includes('大小周')) {
        risks.push(line);
      }

      switch (currentSection) {
        case 'responsibilities':
          responsibilities.push(line);
          break;
        case 'requirements':
          requirements.push(line);
          break;
        case 'skills':
          skills.push(line);
          break;
      }
    }

    return { responsibilities, requirements, skills, risks };
  }
}

export const aiMatchService = new AIMatchService();