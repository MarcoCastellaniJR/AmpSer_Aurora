import http from 'http';

const PORT = 5001;

const server = http.createServer((req, res) => {
  console.log(`[REQUEST] ${req.method} ${req.url}`);
  
  if (req.url === '/test' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: 'HTTP module works' }));
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[OK] HTTP server running on http://0.0.0.0:${PORT}`);
});

server.on('error', (err) => {
  console.error('[ERROR]', err);
});
