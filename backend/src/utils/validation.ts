import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const emailConfigSchema = z.object({
  service: z.string().min(1),
  host: z.string().optional(),
  port: z.number().int().positive().optional(),
  secure: z.boolean().optional(),
  auth: z.object({
    user: z.string().email(),
    pass: z.string().min(1)
  })
});

export const discoverySchema = z.object({
  keywords: z.array(z.string()).optional(),
  industries: z.array(z.string()).optional()
});

export const addCompanySchema = z.object({
  name: z.string().min(1),
  domain: z.string().url(),
  industry: z.string().optional()
});

export const filterOptionsSchema = z.object({
  salary_min: z.number().nonnegative().optional(),
  salary_max: z.number().nonnegative().optional(),
  city: z.string().optional(),
  experience: z.string().optional(),
  company_size: z.string().optional(),
  industry: z.string().optional(),
  hr_active: z.string().optional(),
  match_min: z.number().min(0).max(100).optional(),
  blacklist_enabled: z.boolean().optional(),
  company: z.string().optional(),
  keyword: z.string().optional(),
  has_email: z.boolean().optional()
});

export const matchSchema = z.object({
  jobIds: z.array(z.number().int().positive()),
  resumeContent: z.string().optional()
});

export const parseJDSchema = z.object({
  jd: z.string().min(10)
});

export const batchDeliverSchema = z.object({
  jobIds: z.array(z.number().int().positive()).min(1)
});

export const blacklistItemSchema = z.object({
  type: z.enum(['company', 'keyword']),
  value: z.string().min(1)
});

export const emailSendSchema = z.object({
  toEmail: z.string().email(),
  subject: z.string().min(1),
  body: z.string().min(1),
  resumeId: z.number().int().positive()
});

export const emailValidateSchema = z.object({
  email: z.string().email()
});

export const validateRequest =
  (schema: z.ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (err) {
      const error = err as z.ZodError;
      if (error.issues) {
        res.status(400).json({
          error: 'Validation Error',
          details: error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message
          }))
        });
      } else {
        res.status(400).json({ error: 'Invalid request data' });
      }
    }
  };
