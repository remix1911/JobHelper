export interface Job {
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
  status: 'pending' | 'delivered' | 'read' | 'unread' | 'interview' | 'offer' | 'rejected';
  match_score: number;
  hr_active: string;
  company_size: string;
  industry: string;
  created_at: string;
  updated_at: string;
}

export interface Resume {
  id: number;
  filename: string;
  type: 'pdf' | 'docx' | 'image';
  created_at: string;
}

export interface BlacklistItem {
  id: number;
  type: 'company' | 'keyword';
  value: string;
  created_at: string;
}

export interface DeliveryLog {
  id: number;
  job_id: number;
  resume_id: number;
  status: string;
  message: string;
  greeting: string;
  created_at: string;
}

export interface CrawlConfig {
  keyword: string;
  city: string;
  salary_min: number;
  salary_max: number;
  experience: string;
  platform: string[];
}

export interface CrawlStatus {
  running: boolean;
  progress: number;
  total: number;
  current: string;
  message: string;
}

export interface FilterOptions {
  salary_min?: number;
  salary_max?: number;
  city?: string;
  experience?: string;
  company_size?: string;
  industry?: string;
  hr_active?: string;
  match_min?: number;
  blacklist_enabled?: boolean;
  company?: string;
  keyword?: string;
  has_email?: boolean;
}

export interface MatchResult {
  job_id: number;
  score: number;
  level: 'high' | 'medium' | 'low';
  analysis: string;
}

export interface DeliveryResult {
  job_id: number;
  success: boolean;
  message: string;
  greeting: string;
}

export interface DashboardStats {
  today_crawled: number;
  pending_count: number;
  delivered_count: number;
  interview_count: number;
  today_delivered: number;
}

export interface ParsedJD {
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  risks: string[];
}

export interface EmailConfig {
  service: string;
  host?: string;
  port?: number;
  secure?: boolean;
  auth: {
    user: string;
    pass: string;
  };
}