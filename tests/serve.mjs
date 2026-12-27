// Serves dist/ the way the real hosts do: plain files, and 404.html for the rest.
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

http
  .createServer(async (request, reply) => {
    let name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (name.endsWith('/')) name += 'index.html';
    const file = path.join(root, path.normalize(name));
    const send = (status, type, body) => reply.writeHead(status, { 'content-type': type ?? 'application/octet-stream' }).end(body);
    try {
      send(200, types[path.extname(file)], await fs.readFile(file));
    } catch {
      send(404, types['.html'], await fs.readFile(path.join(root, '404.html')));
    }
  })
  .listen(4322, '127.0.0.1');
