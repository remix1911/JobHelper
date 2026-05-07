const http = require('http');

const server = http.createServer((req, res) => {
  console.log('收到请求:', req.url);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Hello World' }));
});

server.listen(3005, '127.0.0.1', async () => {
  console.log('Server running on port 3005');
  
  // 从内部测试请求
  const options = {
    hostname: '127.0.0.1',
    port: 3005,
    path: '/',
    method: 'GET'
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      console.log('内部测试响应:', data);
      server.close(() => {
        console.log('服务器已关闭');
      });
    });
  });
  
  req.on('error', (e) => {
    console.error('内部测试请求失败:', e.message);
    server.close();
  });
  
  req.end();
});