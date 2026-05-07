import { Request, Response } from 'express';
import multer from 'multer';
import { dbService } from '../utils/database';
import { deliveryService } from '../services/deliveryService';
import iconv from 'iconv-lite';

const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['.pdf', '.docx', '.doc'];
    const ext = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('只支持PDF和DOCX格式'));
    }
  }
});

function parseFilenameFromHeader(header: string): string | null {
  if (!header) return null;
  
  const matches = header.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
  if (!matches) return null;
  
  let filename = matches[1].trim();
  
  if (filename.startsWith('"') && filename.endsWith('"')) {
    filename = filename.slice(1, -1);
  }
  
  return filename;
}

function decodeFilename(encodedName: string): string {
  if (!encodedName) return encodedName;
  
  try {
    const decoded = decodeURIComponent(encodedName);
    if (/[\u0080-\uffff]/.test(decoded)) {
      return decoded;
    }
  } catch {
    // decodeURIComponent失败，尝试其他方法
  }
  
  try {
    const gbkDecoded = iconv.decode(Buffer.from(encodedName, 'binary'), 'GBK');
    if (/[\u0080-\uffff]/.test(gbkDecoded)) {
      return gbkDecoded;
    }
  } catch {
    // GBK解码失败
  }
  
  try {
    const utf8Buffer = Buffer.from(encodedName, 'utf-8');
    const utf8String = utf8Buffer.toString('utf-8');
    if (/[\u0080-\uffff]/.test(utf8String)) {
      return utf8String;
    }
  } catch {
    // UTF-8解码失败
  }
  
  return encodedName;
}

export const deliveryController = {
  getResumes: async (req: Request, res: Response) => {
    try {
      const resumes = await dbService.getResumes();
      res.json(resumes.map((r: any) => ({
        id: r.id,
        filename: r.filename,
        type: r.type,
        created_at: r.created_at
      })));
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  uploadResume: [
    upload.single('resume'),
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: '请上传简历文件' });
        }

        let filename = req.file.originalname;
        
        const contentDisposition = req.headers['content-disposition'];
        if (contentDisposition) {
          const parsedFilename = parseFilenameFromHeader(contentDisposition);
          if (parsedFilename) {
            filename = parsedFilename;
          }
        }
        
        filename = decodeFilename(filename);
        
        const content = req.file.buffer;
        let type: 'pdf' | 'docx' | 'image' = 'pdf';

        const lowerFilename = filename.toLowerCase();
        if (lowerFilename.endsWith('.docx') || lowerFilename.endsWith('.doc')) {
          type = 'docx';
        } else if (lowerFilename.endsWith('.png') || lowerFilename.endsWith('.jpg') || lowerFilename.endsWith('.jpeg')) {
          type = 'image';
        }

        await dbService.addResume({ filename, content, type });
        res.json({ message: '上传成功', filename });
      } catch (error) {
        res.status(500).json({ error: String(error) });
      }
    }
  ],

  deleteResume: (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      dbService.deleteResume(id);
      res.json({ message: '删除成功' });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  batchDeliver: async (req: Request, res: Response) => {
    try {
      const { jobIds, resumeId } = req.body;

      if (!jobIds || !Array.isArray(jobIds) || !resumeId) {
        return res.status(400).json({ error: '缺少必填参数' });
      }

      const results = await deliveryService.batchDeliver(jobIds, resumeId);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  getDeliveryLogs: (req: Request, res: Response) => {
    try {
      const jobId = req.query.jobId ? parseInt(req.query.jobId as string) : undefined;
      const logs = dbService.getDeliveryLogs(jobId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  },

  getDeliveryLogById: async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const logs = await dbService.getDeliveryLogs();
      const log = logs.find((l: any) => l.id === id);
      
      if (!log) {
        return res.status(404).json({ error: '投递日志不存在' });
      }

      res.json(log);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  }
};