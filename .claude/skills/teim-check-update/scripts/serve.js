// 用法：node serve.js <資料夾> [連接埠，預設 8791]：只開放本機的靜態伺服器
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || '.'), port = +process.argv[3] || 8791;
const TYPE = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript;charset=utf-8', '.css': 'text/css;charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
http.createServer((q, r) => {
  let f; try { f = path.join(root, decodeURIComponent(q.url.split('?')[0])); } catch { r.writeHead(400); return r.end(); }
  if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end('not found'); }
  r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(r);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/ → ${root}`));
