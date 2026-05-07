import express from 'express';
import cors from 'cors';
import { setupRoutes } from './routes';
import { dbService } from './utils/database';
import { logger } from './utils/logger';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 3002;

const allowedOrigins = ['http://localhost:8080', 'http://localhost:8082', 'http://127.0.0.1:8080', 'http://127.0.0.1:8082'];

if (!fs.existsSync('./data')) {
  fs.mkdirSync('./data', { recursive: true });
}

if (!fs.existsSync('./logs')) {
  fs.mkdirSync('./logs', { recursive: true });
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info(`[${req.method}] ${req.path}`, {
    query: req.query,
    body: req.body ? JSON.stringify(req.body).substring(0, 500) : null
  });
  next();
});

setupRoutes(app);

app.get('/', (req, res) => {
  res.json({ message: 'JobHelper Backend is running' });
});

app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error(`Error: ${error.message}`, { stack: error.stack });
  res.status(error.status || 500).json({
    error: error.message || 'Internal Server Error'
  });
});

async function startServer() {
  logger.info('正在初始化数据库...');
  await dbService.init();
  logger.info('数据库初始化完成');
  logger.info('正在启动服务器...');
  const server = app.listen(PORT, () => {
    logger.info(`Backend server running on http://localhost:${PORT}`);
  });

  process.on('SIGINT', () => {
    logger.info('正在关闭服务器...');
    server.close(() => {
      logger.info('服务器已关闭');
      process.exit(0);
    });
  });
}

startServer();