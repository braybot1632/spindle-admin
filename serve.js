import { createServer } from 'http';
import { readFileSync, existsSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const DIST = join(__dirname, 'dist');
const PORT = process.env.PORT || 3000;

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

createServer((req, res) => {
  let filePath = join(DIST, req.url.split('?')[0]);
  if (!existsSync(filePath) || filePath === DIST || filePath.endsWith('/')) {
    filePath = join(DIST, 'index.html');
  }
  const ext = extname(filePath);
  const contentType = MIME[ext] || 'application/octet-stream';
  try {
    const data = readFileSync(filePath);
    const headers = { 'Content-Type': contentType };
    if (ext !== '.html') headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    res.writeHead(200, headers);
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(PORT, () => console.log(`Admin panel running on port ${PORT}`));
