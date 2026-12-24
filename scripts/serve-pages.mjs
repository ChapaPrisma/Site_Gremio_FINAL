// Serve a pasta dist/ como o GitHub Pages serve: sob /Site_Gremio_FINAL/,
// com /features abrindo features.html e 404.html para o que não existe.
// Os testes do Playwright usam este servidor; rode `npm run build:web` antes.
import { readFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const port = Number(process.env.PORT ?? 4173);
const base = JSON.parse(readFileSync('app.json', 'utf8')).expo.experiments.baseUrl;
const dist = resolve('dist');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

// Procura o arquivo do endereço pedido, como o GitHub Pages: /x, /x.html e /x/index.html.
async function findFile(pathname) {
  if (!pathname.startsWith(base)) return null;
  const relative = decodeURIComponent(pathname.slice(base.length)).replace(/^\/+/, '');
  const target = resolve(dist, relative);
  if (target !== dist && !target.startsWith(dist + sep)) return null;
  for (const candidate of [target, `${target}.html`, join(target, 'index.html')]) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

export const createSite = () =>
  createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const file = await findFile(pathname);
    const served = file ?? join(dist, '404.html');
    response.writeHead(file ? 200 : 404, {
      'content-type': types[extname(served)] ?? 'application/octet-stream',
    });
    response.end(await readFile(served));
  });

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  createSite().listen(port, () => {
    console.log(`Site em http://localhost:${port}${base}/`);
  });
}
