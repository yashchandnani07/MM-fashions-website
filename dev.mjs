// Local server that mirrors vercel.json: node dev.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

try { process.loadEnvFile('.env.local'); } catch {}
const port = process.env.PORT || 4173;
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const api = {};
for (const n of ['page', 'img', 'admin']) api[n] = await import(`./api/${n}.js`);

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${port}`);
    let path = url.pathname === '/upload' ? '/upload.html' : url.pathname;
    const fn = /^\/api\/(page|img|admin)$/.exec(path)?.[1]
      || (path === '/' || (path.endsWith('.html') && path !== '/upload.html') ? 'page' : null);
    if (fn) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const request = new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
      const handler = api[fn][req.method];
      const out = handler ? await handler(request) : new Response('Method not allowed', { status: 405 });
      res.writeHead(out.status, Object.fromEntries(out.headers));
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    // only the public files; never .env, .data, lib or package files
    if (!/^\/(images\/[\w/.-]+|[\w-]+\.(css|js|html))$/.test(path) || path.includes('..')) throw 0;
    const body = await readFile(`.${path}`);
    res.writeHead(200, { 'content-type': mime[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch (e) {
    if (e) console.error(e);
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
