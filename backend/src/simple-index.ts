import express from 'express';
import cors from 'cors';
import fs from 'fs';

const app = express();
const PORT = 3001;

if (!fs.existsSync('./data')) {
  fs.mkdirSync('./data', { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({ message: 'JobHelper Backend is running' });
});

// 延迟加载路由，避免启动时加载所有模块
app.use('/api', (req, res, next) => {
  require('./routes').setupRoutes(app);
  next();
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});