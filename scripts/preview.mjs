// Prévia do site com os textos que ainda não estão em produção: `npm run preview`.
//
// As páginas de texto desta branch estão em migrações que só entram no banco quando ela virar a
// principal. Aqui, um Postgres em memória (PGlite) roda essas migrações, e um servidor local
// responde por public.pages (e por outras tabelas que ainda não existem lá) com o resultado. O
// resto dos dados vem do Supabase de verdade, só leitura. Nada é gravado em lugar nenhum.
//
//   npm run preview            gera o site e serve em http://localhost:4300
//   npm run preview -- --dev   só o banco de mentira, para usar com `expo start --web`
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { loadEnvFile } from 'node:process';

import { PGlite } from '@electric-sql/pglite';

import { createSite } from './serve-pages.mjs';

const port = Number(process.env.PORT ?? 4300);
const dataPort = port + 1;
loadEnvFile('.env.local');
const upstream = process.env.EXPO_PUBLIC_SUPABASE_URL;

// Tabelas que a prévia responde sozinha: as migrações que criam ou preenchem uma delas.
const localTables = ['pages', 'matches', 'internships', 'features'];
const orders = {
  pages: 'order by position, title',
  features: 'order by category_position, position',
};
const touchesLocalTable = new RegExp(`public\\.(${localTables.join('|')})\\b`);

const db = await PGlite.create();
await db.exec('create role anon; create role authenticated; create schema private;');
for (const file of readdirSync('supabase/migrations').sort()) {
  const sql = readFileSync(`supabase/migrations/${file}`, 'utf8');
  if (touchesLocalTable.test(sql.replace(/^\s*--.*$/gm, ''))) await db.exec(sql);
}

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET,POST,HEAD,OPTIONS',
};

createServer(async (request, response) => {
  if (request.method === 'OPTIONS') return response.writeHead(204, cors).end();
  try {
    const url = new URL(request.url, 'http://localhost');
    const table = localTables.find((name) => url.pathname === `/rest/v1/${name}`);
    if (table) {
      const order = orders[table] ?? '';
      const { rows } = await db.query(`select to_jsonb(t) as row from public.${table} t ${order}`);
      response.writeHead(200, { ...cors, 'content-type': 'application/json' });
      return response.end(JSON.stringify(rows.map((item) => item.row)));
    }
    // Só leitura: a prévia nunca escreve no banco de verdade.
    if (
      request.method !== 'GET' &&
      request.method !== 'HEAD' &&
      !url.pathname.startsWith('/functions/')
    ) {
      return response.writeHead(405, cors).end();
    }
    const { host, connection, 'accept-encoding': _, ...headers } = request.headers;
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const answer = await fetch(upstream + url.pathname + url.search, {
      method: request.method,
      headers,
      body: chunks.length ? Buffer.concat(chunks) : undefined,
    });
    response.writeHead(answer.status, {
      ...cors,
      'content-type': answer.headers.get('content-type') ?? 'application/json',
    });
    response.end(Buffer.from(await answer.arrayBuffer()));
  } catch (error) {
    console.error(error.message);
    response.writeHead(502, cors).end();
  }
}).listen(dataPort, '127.0.0.1', async () => {
  console.log(`Dados da prévia em http://localhost:${dataPort}`);
  if (process.argv.includes('--dev')) return;
  const env = { ...process.env, EXPO_PUBLIC_SUPABASE_URL: `http://localhost:${dataPort}` };
  if (!process.argv.includes('--serve')) {
    const build = spawn('npm run build:web', { env, stdio: 'inherit', shell: true });
    const code = await new Promise((done) => build.on('close', done));
    if (code !== 0) process.exit(code);
  }
  createSite().listen(port, () => {
    console.log(`Prévia em http://localhost:${port}/Site_Gremio_FINAL/`);
  });
});
