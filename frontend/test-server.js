const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Test server running on all interfaces!\n');
});

const PORT = 3002;
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`Test server running on http://${HOST}:${PORT}`);
  console.log(`Access from other devices: http://192.168.1.102:${PORT}`);
});
