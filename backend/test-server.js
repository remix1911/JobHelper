const express = require('express');
const app = express();
const PORT = 3002;

app.get('/', (req, res) => {
  res.json({ message: 'Test Server is running' });
});

app.get('/api/test', (req, res) => {
  res.json({ test: 'success' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Test Server running on http://127.0.0.1:${PORT}`);
});