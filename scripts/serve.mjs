// 만든 쪽을 내 컴퓨터에서 본다. node scripts/serve.mjs [포트]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize } from 'node:path';
const { base } = JSON.parse(await readFile(new URL('../site.json', import.meta.url))), port = Number(process.argv[2]) || 8795;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p === '/') { r.writeHead(302, { Location: base }); return r.end(); }
  p = normalize(p.replace(base, '/')); if (p.endsWith('/')) p += 'index.html';
  const read = f => readFile(new URL('../dist' + f, import.meta.url));
  try {
    const b = await read(p);
    r.writeHead(200, { 'Content-Type': TYPE[extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    r.end(b);
  }
  catch { r.writeHead(404, { 'Content-Type': TYPE['.html'] }); r.end(await read('/404.html').catch(() => '404')); }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${base}`));
