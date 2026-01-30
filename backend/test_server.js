import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

// Debug middleware
app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.path}`);
  next();
});

// Simple GET
app.get('/test', (req, res) => {
  console.log('[HANDLER] GET /test called');
  res.json({ success: true, message: 'GET works' });
});

// Simple POST
app.post('/test', (req, res) => {
  console.log('[HANDLER] POST /test called');
  console.log('[BODY]', req.body);
  res.json({ success: true, message: 'POST works', received: req.body });
});

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`[OK] Test server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('[ERROR] Server error:', err);
});
