const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  let filePath = req.url === '/' ? '/frontend/index.html' : req.url;
  
  // Handle frontend files
  if (filePath.startsWith('/frontend/')) {
    filePath = path.join(__dirname, filePath);
  } else if (filePath.startsWith('/css/')) {
    filePath = path.join(__dirname, 'frontend', filePath);
  } else {
    filePath = path.join(__dirname, 'frontend', filePath);
  }

  const extname = path.extname(filePath);
  let contentType = 'text/html';

  switch (extname) {
    case '.css': contentType = 'text/css'; break;
    case '.js': contentType = 'text/javascript'; break;
    case '.json': contentType = 'application/json'; break;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('File not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`🚀 Navigation test server running at http://localhost:${PORT}`);
  console.log('📝 Open the URL in your browser to test navigation');
  console.log('🔍 Open browser dev tools (F12) to see console logs');
});