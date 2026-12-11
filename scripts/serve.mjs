import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf' };
const PRIVATE = /(^|[\\/])(\.git|\.github|node_modules|scripts|platform\.json|platform\.lock\.json|platform\.registry\.json|package(-lock)?\.json)([\\/]|$)/;
createServer((req, res) => {
  let f = join('.', normalize(new URL(req.url, 'http://x').pathname).replace(/^(\.\.[/\\])+/, ''));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f) || PRIVATE.test(f)) {
    res.writeHead(404, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
    return res.end(existsSync('404.html') ? readFileSync('404.html') : 'Not found');
  }
  res.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(f));
}).listen(5170, () => console.log('http://localhost:5170/'));