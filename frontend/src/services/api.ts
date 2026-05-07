import axios, { AxiosError } from 'axios';
import { message } from 'antd';
import { Job, FilterOptions, EmailConfig } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const errorData = error.response?.data as { message?: string; error?: string };
    const errorMessage = errorData?.message || errorData?.error || error.message || '请求失败';
    const status = error.response?.status;
    
    if (status === 400) {
      return Promise.reject(error);
    }
    
    if (status === 500) {
      message.error('服务器内部错误，请稍后重试');
    } else if (status === 503) {
      message.error(errorMessage);
    } else if (error.code === 'ECONNABORTED') {
      message.error('请求超时，请检查网络连接');
    } else if (!error.response) {
      message.error('网络连接失败，请检查后端服务是否启动');
    }
    
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

const handleApiCall = async (apiCall: () => Promise<any>) => {
  try {
    const response = await apiCall();
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const companyAPI = {
  crawl: async (urls: string[]) => {
    return handleApiCall(() => api.post('/company/crawl', { urls }));
  }
};

export const discoveryAPI = {
  discover: async (data: { keywords?: string[]; industries?: string[] }) => {
    return handleApiCall(() => api.post('/discovery/discover', data));
  },
  industries: async () => {
    return handleApiCall(() => api.get('/discovery/industries'));
  },
  companies: async () => {
    return handleApiCall(() => api.get('/discovery/companies'));
  },
  addCompany: async (data: { name: string; domain: string; industry?: string }) => {
    return handleApiCall(() => api.post('/discovery/companies', data));
  }
};

export const jobAPI = {
  list: async (params: { [key: string]: any }) => {
    return handleApiCall(() => api.get('/jobs', { params }));
  },
  get: async (id: number) => {
    return handleApiCall(() => api.get(`/jobs/${id}`));
  },
  update: async (id: number, data: Partial<Job>) => {
    return handleApiCall(() => api.put(`/jobs/${id}`, data));
  },
  delete: async (id: number) => {
    return handleApiCall(() => api.delete(`/jobs/${id}`));
  },
  export: async (params: { [key: string]: any }) => {
    return handleApiCall(() => api.get('/jobs/export', { params, responseType: 'blob' }));
  }
};

export const filterAPI = {
  blacklist: async () => {
    return handleApiCall(() => api.get('/filter/blacklist'));
  },
  addBlacklist: async (item: { type: string; value: string }) => {
    return handleApiCall(() => api.post('/filter/blacklist', item));
  },
  deleteBlacklist: async (id: number) => {
    return handleApiCall(() => api.delete(`/filter/blacklist/${id}`));
  },
  apply: async (options: FilterOptions) => {
    return handleApiCall(() => api.post('/filter/apply', options));
  },
  match: async (data: { jobIds: number[]; resumeContent?: string }) => {
    return handleApiCall(() => api.post('/filter/match', data));
  },
  parseJD: async (data: { jd: string }) => {
    return handleApiCall(() => api.post('/filter/parse-jd', data));
  }
};

export const deliveryAPI = {
  resumes: async () => {
    return handleApiCall(() => api.get('/delivery/resumes'));
  },
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return handleApiCall(() => api.post('/delivery/resumes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }));
  },
  deleteResume: async (id: number) => {
    return handleApiCall(() => api.delete(`/delivery/resumes/${id}`));
  },
  batch: async (data: { jobIds: number[] }) => {
    return handleApiCall(() => api.post('/delivery/batch', data));
  },
  logs: async (params?: { jobId?: number }) => {
    return handleApiCall(() => api.get('/delivery/logs', { params }));
  }
};

export const emailAPI = {
  configure: async (config: EmailConfig) => {
    return handleApiCall(() => api.post('/email/config', config));
  },
  verify: async () => {
    return handleApiCall(() => api.post('/email/verify'));
  },
  send: async (data: { toEmail: string; subject: string; body: string; resumeId: number }) => {
    return handleApiCall(() => api.post('/email/send', data));
  },
  batchSend: async (data: { jobIds: number[]; subject: string; body: string; resumeId: number }) => {
    return handleApiCall(() => api.post('/email/batch-send', data));
  }
};

export const statsAPI = {
  dashboard: async () => {
    return handleApiCall(() => api.get('/stats/dashboard'));
  }
};