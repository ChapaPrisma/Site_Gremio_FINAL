// Ajusta a pasta dist/, gerada por `expo export -p web`, para o GitHub Pages.
// Roda depois do export: `npm run build:web` faz os dois passos.
import { copyFileSync, existsSync, rmSync } from 'node:fs';

const dist = 'dist';

// O GitHub Pages mostra 404.html para endereços que não existem;
// o Expo gera a nossa página de "não encontrada" como +not-found.html.
copyFileSync(`${dist}/+not-found.html`, `${dist}/404.html`);

// _sitemap.html é a lista de rotas que o Expo gera para desenvolvimento,
// em inglês e sem o visual do site. Não vai para produção.
if (existsSync(`${dist}/_sitemap.html`)) {
  rmSync(`${dist}/_sitemap.html`);
}

console.log('dist/ pronta para o GitHub Pages: 404.html criada, _sitemap.html removida.');
