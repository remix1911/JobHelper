import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Test Server is running' });
});

app.post('/api/discovery/discover', async (req, res) => {
  console.log('收到发现请求:', req.body);
  try {
    const { keywords, industries } = req.body;
    console.log(`关键词: ${keywords}, 行业: ${industries}`);
    
    // 模拟发现结果
    const mockJobs = [
      {
        title: '产品经理招聘',
        company: '测试公司',
        location: '北京',
        email: 'hr@test.com',
        url: 'https://example.com/careers',
        description: '负责产品规划',
        requirements: '本科以上'
      }
    ];
    
    res.json({ message: '发现完成', discovered: 1, saved: 1 });
  } catch (error) {
    console.error('发现失败:', error);
    res.status(500).json({ error: String(error) });
  }
});

app.get('/api/discovery/industries', (req, res) => {
  res.json(['互联网', '电商', 'AI', '教育']);
});

app.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}`);
});