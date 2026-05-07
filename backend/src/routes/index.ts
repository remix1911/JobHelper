import { Express, Request, Response, NextFunction } from 'express';
import { validateRequest, discoverySchema, addCompanySchema, filterOptionsSchema, matchSchema, parseJDSchema, batchDeliverSchema, blacklistItemSchema, emailConfigSchema, emailSendSchema, emailValidateSchema } from '../utils/validation';

export const setupRoutes = (app: Express) => {
  // Company crawl routes
  app.post('/api/company/crawl', async (req, res) => {
    const { companyCrawlController } = await import('../controllers/companyCrawlController');
    companyCrawlController.crawlCompanyJobs(req, res);
  });

  // Discovery routes (雷达功能)
  app.post('/api/discovery/discover', validateRequest(discoverySchema), async (req, res) => {
    const { discoveryController } = await import('../controllers/discoveryController');
    discoveryController.discover(req, res);
  });
  
  app.get('/api/discovery/industries', async (req, res) => {
    const { discoveryController } = await import('../controllers/discoveryController');
    discoveryController.getIndustries(req, res);
  });
  
  app.get('/api/discovery/companies', async (req, res) => {
    const { discoveryController } = await import('../controllers/discoveryController');
    discoveryController.getCompanies(req, res);
  });
  
  app.post('/api/discovery/companies', validateRequest(addCompanySchema), async (req, res) => {
    const { discoveryController } = await import('../controllers/discoveryController');
    discoveryController.addCompany(req, res);
  });

  // Jobs routes
  app.get('/api/jobs', async (req, res) => {
    const { jobController } = await import('../controllers/jobController');
    jobController.getJobs(req, res);
  });
  
  app.get('/api/jobs/:id', async (req, res) => {
    const { jobController } = await import('../controllers/jobController');
    jobController.getJobById(req, res);
  });
  
  app.put('/api/jobs/:id', async (req, res) => {
    const { jobController } = await import('../controllers/jobController');
    jobController.updateJob(req, res);
  });
  
  app.delete('/api/jobs/:id', async (req, res) => {
    const { jobController } = await import('../controllers/jobController');
    jobController.deleteJob(req, res);
  });
  
  app.get('/api/jobs/export', async (req, res) => {
    const { jobController } = await import('../controllers/jobController');
    jobController.exportJobs(req, res);
  });

  // Filter routes
  app.get('/api/filter/blacklist', async (req, res) => {
    const { filterController } = await import('../controllers/filterController');
    filterController.getBlacklist(req, res);
  });
  
  app.post('/api/filter/blacklist', validateRequest(blacklistItemSchema), async (req, res) => {
    const { filterController } = await import('../controllers/filterController');
    filterController.addBlacklistItem(req, res);
  });
  
  app.delete('/api/filter/blacklist/:id', async (req, res) => {
    const { filterController } = await import('../controllers/filterController');
    filterController.deleteBlacklistItem(req, res);
  });
  
  app.post('/api/filter/apply', validateRequest(filterOptionsSchema), async (req, res) => {
    const { filterController } = await import('../controllers/filterController');
    filterController.applyFilter(req, res);
  });
  
  app.post('/api/filter/match', validateRequest(matchSchema), async (req, res) => {
    const { filterController } = await import('../controllers/filterController');
    filterController.analyzeMatch(req, res);
  });
  
  app.post('/api/filter/parse-jd', validateRequest(parseJDSchema), async (req, res) => {
    const { filterController } = await import('../controllers/filterController');
    filterController.parseJD(req, res);
  });

  // Delivery routes
  app.get('/api/delivery/resumes', async (req, res) => {
    const { deliveryController } = await import('../controllers/deliveryController');
    deliveryController.getResumes(req, res);
  });
  
  app.post('/api/delivery/resumes', async (req, res, next) => {
    const { deliveryController } = await import('../controllers/deliveryController');
    const multer = await import('multer');
    const multerInstance = (multer.default as any);
    const storage = multerInstance.memoryStorage();
    const upload = multerInstance({
      storage: storage,
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (req: any, file: any, cb: any) => {
        const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
        if (!allowedTypes.includes(file.mimetype)) {
          return cb(new Error('只允许上传 PDF 或 DOCX 文件'));
        }
        cb(null, true);
      }
    });
    upload.single('resume')(req, res, (err: any) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      (deliveryController.uploadResume as any)(req, res);
    });
  });
  
  app.delete('/api/delivery/resumes/:id', async (req, res) => {
    const { deliveryController } = await import('../controllers/deliveryController');
    deliveryController.deleteResume(req, res);
  });
  
  app.post('/api/delivery/batch', validateRequest(batchDeliverSchema), async (req, res) => {
    const { deliveryController } = await import('../controllers/deliveryController');
    deliveryController.batchDeliver(req, res);
  });
  
  app.get('/api/delivery/logs', async (req, res) => {
    const { deliveryController } = await import('../controllers/deliveryController');
    deliveryController.getDeliveryLogs(req, res);
  });
  
  app.get('/api/delivery/logs/:id', async (req, res) => {
    const { deliveryController } = await import('../controllers/deliveryController');
    deliveryController.getDeliveryLogById(req, res);
  });

  // Email routes
  app.post('/api/email/config', validateRequest(emailConfigSchema), async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.configure(req, res);
  });
  
  app.post('/api/email/send', validateRequest(emailSendSchema), async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.sendResume(req, res);
  });
  
  app.post('/api/email/batch-send', async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.batchSendResumes(req, res);
  });
  
  app.post('/api/email/verify', async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.verify(req, res);
  });

  app.post('/api/email/validate', validateRequest(emailValidateSchema), async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.validateEmail(req, res);
  });

  app.post('/api/email/batch-validate', async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.batchValidateEmails(req, res);
  });

  app.get('/api/email/validate-jobs', async (req, res) => {
    const { emailController } = await import('../controllers/emailController');
    emailController.validateJobEmails(req, res);
  });

  // Stats routes
  app.get('/api/stats/dashboard', async (req, res) => {
    const { statsController } = await import('../controllers/statsController');
    statsController.getDashboardStats(req, res);
  });
};