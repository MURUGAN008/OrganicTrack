const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();
const PORT = 8001; // Use the backend port expected by the system

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Proxy OK', target: 'http://localhost:8002' });
});

// Proxy all /api requests to our Node.js backend on port 8002
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:8002',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '' // Remove /api prefix when forwarding
  }
}));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Proxy server running on port ${PORT}`);
  console.log(`Forwarding /api requests to http://localhost:8002`);
});