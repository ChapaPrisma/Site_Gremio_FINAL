import { expect, test, type Page } from '@playwright/test';

import { SHOW_FUJAS } from '../src/constants/flags';
import { mockTable } from './mocks';

// Confere o site exportado (dist/) num navegador de verdade: o que o CLAUDE.md
// pede antes de dar uma página como pronta e o checklist de entrega do PR.

// Cada teste abre a sua página: podem rodar ao mesmo tempo.
test.describe.configure({ mode: 'parallel' });

const pages = [
  { path: '', name: 'inicio', h1: 'Grêmio Politécnico', title: 'Grêmio Politécnico' },
  { path: 'menu', name: 'cardapio', h1: 'Cardápio', title: 'Cardápio · Grêmio Politécnico' },
  ...(SHOW_FUJAS
    ? [
        { path: 'fujas', name: 'fujas', h1: 'Fujas', title: 'Fujas · Grêmio Politécnico' },
        // Matéria do Fuja: como nas páginas do guia, o conteúdo chega do banco depois de abrir.
        {
          path: 'fujas/calculo-2',
          name: 'fujas-calculo-2',
          h1: 'Cálculo II',
          title: 'Cálculo II · Grêmio Politécnico',
          h1InStaticHtml: false,
        },
        // Raio-X de uma prova do Fuja: também chega do banco depois de abrir.
        {
          path: 'fujas/calculo-2/p2',
          name: 'fujas-calculo-2-p2',
          h1: 'Cálculo II: Raio-X da P2',
          title: 'Cálculo II: Raio-X da P2 · Grêmio Politécnico',
          h1InStaticHtml: false,
        },
      ]
    : []),
  { path: 'agenda', name: 'agenda', h1: 'Agenda', title: 'Agenda · Grêmio Politécnico' },
  {
    path: 'guide/features',
    name: 'funcionalidades',
    h1: 'Funcionalidades',
    title: 'Funcionalidades · Grêmio Politécnico',
  },
  {
    path: 'guide/about',
    name: 'sobre',
    h1: 'Sobre',
    title: 'Sobre · Grêmio Politécnico',
  },
  {
    path: 'guide/credits',
    name: 'creditos',
    h1: 'Créditos',
    title: 'Créditos · Grêmio Politécnico',
  },
  {
    path: 'guide',
    name: 'aluno',
    h1: 'Área do aluno',
    title: 'Área do aluno · Grêmio Politécnico',
  },
  {
    path: 'guide/sports',
    name: 'atletica',
    h1: 'Atlética',
    title: 'Atlética · Grêmio Politécnico',
  },
  { path: 'guide/search', name: 'busca', h1: 'Busca', title: 'Busca · Grêmio Politécnico' },
  { path: 'union', name: 'o-gremio', h1: 'O Grêmio', title: 'O Grêmio · Grêmio Politécnico' },
  {
    path: 'union/alumni',
    name: 'ex-alunos',
    h1: 'Ex-alunos',
    title: 'Ex-alunos · Grêmio Politécnico',
  },
  {
    path: 'union/partners',
    name: 'parcerias',
    h1: 'Parcerias',
    title: 'Parcerias · Grêmio Politécnico',
  },
  { path: 'union/shop', name: 'loja', h1: 'Loja', title: 'Loja · Grêmio Politécnico' },
  {
    path: 'guide/disciplines',
    name: 'disciplinas',
    h1: 'Disciplinas',
    title: 'Disciplinas · Grêmio Politécnico',
  },
  // Ficha de uma disciplina: o conteúdo chega do banco depois de abrir; até lá, o h1 é o código.
  {
    path: 'guide/disciplines/0313101',
    name: 'disciplina-0313101',
    h1: 'Introdução à Engenharia Civil',
    title: 'Introdução à Engenharia Civil · Grêmio Politécnico',
  },
  {
    path: 'guide/rooms',
    name: 'salas',
    h1: 'Salas e grade',
    title: 'Salas e grade · Grêmio Politécnico',
  },
  {
    path: 'guide/buses',
    name: 'circulares',
    h1: 'Circulares',
    title: 'Circulares · Grêmio Politécnico',
  },
  {
    path: 'guide/extension-groups',
    name: 'grupos-de-extensao',
    h1: 'Grupos de extensão e coletivos',
    title: 'Grupos de extensão e coletivos · Grêmio Politécnico',
  },
  {
    path: 'union/projects',
    name: 'projetos',
    h1: 'Projetos com grupos e empresas',
    title: 'Projetos com grupos e empresas · Grêmio Politécnico',
  },
  {
    path: 'union/transparency',
    name: 'transparencia',
    h1: 'Transparência',
    title: 'Transparência · Grêmio Politécnico',
  },
  {
    path: 'guide/demands',
    name: 'demandas',
    h1: 'Demandas',
    title: 'Demandas · Grêmio Politécnico',
  },
  {
    path: 'guide/problems',
    name: 'mapa-de-problemas',
    h1: 'Mapa de problemas',
    title: 'Mapa de problemas · Grêmio Politécnico',
  },
  {
    path: 'guide/first-steps',
    name: 'manual-do-bixo',
    h1: 'Manual do bixo',
    title: 'Manual do bixo · Grêmio Politécnico',
  },
  {
    path: 'guide/buildings',
    name: 'onde-fica-cada-engenharia',
    h1: 'Onde fica cada engenharia',
    title: 'Onde fica cada engenharia · Grêmio Politécnico',
  },
  {
    path: 'guide/campus',
    name: 'campus-em-3d',
    h1: 'Campus em 3D',
    title: 'Campus em 3D · Grêmio Politécnico',
  },
  {
    path: 'guide/button-football',
    name: 'futebol-de-botao',
    h1: 'Futebol de botão',
    title: 'Futebol de botão · Grêmio Politécnico',
  },
  // Páginas do guia: o texto vem do banco depois de abrir, então o HTML estático só tem
  // título e descrição, e o h1 provisório.
  {
    path: 'guide/bandejoes',
    name: 'guia-bandejoes',
    h1: 'Bandejões',
    title: 'Bandejões · Grêmio Politécnico',
  },
];

// Larguras da regra 9 do CLAUDE.md: celular pequeno, notebook e monitor.
const widths = [375, 1024, 1440];

// Guarda erros do console e exceções da página para checar no fim do teste.
// expectedNotFound: endereço cujo 404 é esperado (a própria página 404), que o navegador
// também registra como erro no console.
function collectErrors(page: Page, expectedNotFound?: RegExp) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (expectedNotFound?.test(message.location().url) && message.text().includes('404')) return;
    errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

// Elementos que passam da borda direita da tela: rolagem horizontal ou conteúdo cortado.
// Não contam o que está dentro de um <svg> (cortado por ele), do mosaico da capa (enfeite que sai da
// tela de propósito) e do letreiro (que rola dentro da própria faixa).
function elementsPastRightEdge(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('#root *'))
      .filter((element) => !element.parentElement?.closest('svg, .sign-window'))
      .filter((element) => !element.closest('.mosaic'))
      .filter((element) => {
        const box = element.getBoundingClientRect();
        return box.width > 0 && box.right > window.innerWidth + 1;
      })
      .slice(0, 5)
      .map((element) => `${element.tagName} "${element.textContent?.slice(0, 40)}"`),
  );
}

// Palavras quebradas no meio, como "Funcionalidade" numa linha e "s" na outra: o navegador
// quebra a palavra quando ela não cabe na largura, e nada passa da borda. Quebrar depois do hífen
// ("crédito-" e "trabalho") é o normal em português.
function wordsSplitAcrossLines(page: Page) {
  return page.evaluate(() => {
    const split: string[] = [];
    const root = document.getElementById('root');
    if (!root) return split;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of (node.textContent ?? '').matchAll(/[^\s\u200b-]+-*/g)) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const lines = new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top)));
        if (lines.size > 1) split.push(match[0]);
      }
    }
    return split.slice(0, 5);
  });
}

// Jogos e vagas começam vazios, e as tabelas só chegam ao banco junto com esta parte do site.
test.beforeEach(async ({ page }) => {
  await mockTable(page, 'matches', []);
  await mockTable(page, 'internships', []);
});

for (const info of pages) {
  test.describe(`página ${info.name}`, () => {
    test('HTML estático tem idioma, título, descrição e o h1 esperado', async ({ request }) => {
      const response = await request.get(info.path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('<html lang="pt-BR"');
      expect(html).toContain(`<title>${info.title}</title>`);
      expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/);
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(info.h1InStaticHtml === false ? 0 : 1);
    });

    for (const width of widths) {
      test(`em ${width} px: sem erros, nada passando da tela nem palavra quebrada`, async ({
        page,
      }) => {
        const errors = collectErrors(page);
        await page.setViewportSize({ width, height: 900 });
        // As posições finais: com movimento, uma peça pode estar no meio do caminho.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(info.path);
        await expect(page.getByRole('heading', { level: 1, name: info.h1 })).toBeVisible();
        await expect(page).toHaveTitle(info.title);
        await page.waitForLoadState('networkidle');

        await page.screenshot({ path: `screenshots/web/${info.name}-${width}.png` });
        expect(await elementsPastRightEdge(page)).toEqual([]);
        expect(await wordsSplitAcrossLines(page)).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}

for (const path of ['', 'guide', 'union', 'union/alumni', 'union/partners', 'guide/sports']) {
  for (const width of [375, 1440]) {
    test(`com movimento, /${path} em ${width} px: rola até o fim sem erro nem rolagem de lado`, async ({
      page,
    }) => {
      const errors = collectErrors(page);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const screen = page.locator('.screen').last();
      for (let step = 0; step < 14; step += 1) {
        await screen.evaluate((element) => element.scrollBy(0, 700));
        await page.waitForTimeout(60);
      }
      const sideways = await screen.evaluate((element) => {
        element.scrollLeft = 50;
        return element.scrollLeft;
      });
      expect(sideways).toBe(0);
      expect(errors).toEqual([]);
    });
  }
}

test('funcionalidades: a lista vem do banco, com a situação e o link de cada uma', async ({
  page,
}) => {
  await page.goto('guide/features');
  // Cada grupo é um h2; o estado de erro não tem nenhum.
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  await expect(page.getByText('Não foi possível carregar a lista')).toHaveCount(0);
  const menu = page.getByRole('listitem').filter({ hasText: 'Cardápio dos bandejões' });
  await expect(menu.getByText('Pronta')).toBeVisible();
  await expect(menu.getByRole('link')).toHaveAttribute('href', /\/menu$/);
});

test('cardápio: os quatro bandejões, com dias para escolher', async ({ page }) => {
  await page.goto('menu');
  // O escolhido vem na bandeja (h2); os outros três, embaixo (h3).
  for (const name of ['Central', 'Física', 'Químicas', 'Prefeitura']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(page.getByText('Não foi possível carregar o cardápio')).toHaveCount(0);

  // Trocar de dia mostra o cardápio daquele dia.
  const days = page.getByRole('tab');
  if ((await days.count()) > 1) {
    await days.nth(1).click();
    await expect(days.nth(1)).toHaveAttribute('aria-selected', 'true');
  }
});

test('cardápio: sem internet, mostra a cópia guardada', async ({ page, context }) => {
  await page.goto('menu');
  await expect(page.getByRole('heading', { name: 'Central', exact: true })).toBeVisible();

  // Corta só o acesso ao banco: o site continua carregando, o Supabase não responde.
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  // A cópia aparece na hora; o aviso, só depois que o Supabase desiste de tentar de novo
  // (3 novas tentativas, esperando 1, 2 e 4 s).
  await expect(page.getByRole('heading', { name: 'Central', exact: true })).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando o cardápio salvo')).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('heading', { name: 'Central', exact: true })).toBeVisible();
});

test('guia: do primeiro nível até uma página, com links e volta', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('guide');
  await page.getByRole('main').getByRole('link', { name: 'Manual do bixo' }).first().click();
  await expect(page).toHaveURL(/\/guide\/first-steps$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Manual do bixo' })).toBeVisible();
  await expect(page).toHaveTitle('Manual do bixo · Grêmio Politécnico');

  await page.getByRole('link', { name: 'Bandejões' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bandejões' })).toBeVisible();
  // O Markdown vira seções, lista e links.
  await expect(page.getByRole('heading', { level: 2, name: 'Onde ficam' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Central' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cardápio', exact: true }).last()).toHaveAttribute(
    'href',
    /\/Site_Gremio_FINAL\/menu$/,
  );

  await page.getByRole('link', { name: '← Manual do bixo' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Manual do bixo' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('cada ferramenta se alcança pela Busca e volta para a sua área', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = collectErrors(page);
  const student = { back: '← Aluno', h1: 'Área do aluno' };
  const union = { back: '← O Grêmio', h1: 'O Grêmio' };
  for (const [path, area] of [
    ['guide/rooms', student],
    ['guide/buses', student],
    ['guide/disciplines', student],
    ['guide/extension-groups', student],
    ['guide/sports', student],
    ['guide/buildings', student],
    ['guide/campus', student],
    ['guide/first-steps', student],
    ['guide/demands', student],
    ['guide/problems', student],
    ['union/transparency', union],
    ['union/projects', union],
    ['union/shop', union],
    ['union/alumni', union],
    ['union/partners', union],
  ] as const) {
    await page.goto('guide/search');
    await page.getByRole('main').locator(`a[href$="/${path}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`/${path}$`));
    await page.getByRole('link', { name: area.back }).click();
    // Sem placa de vídeo, o Campus em 3D ainda está sendo desenhado e segura a volta por alguns segundos.
    await expect(page.getByRole('heading', { level: 1, name: area.h1, exact: true })).toBeVisible({
      timeout: 15_000,
    });
  }
  expect(errors).toEqual([]);
});

test('sem internet e sem cópia, dá para tentar de novo', async ({ page, context }) => {
  // O Supabase desiste depois de 3 novas tentativas (1, 2 e 4 s).
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.goto('menu');
  const retry = page.getByRole('button', { name: 'Tentar de novo' });
  await expect(retry).toBeVisible({ timeout: 15_000 });
  await context.unroute('**/rest/v1/**');
  await retry.click();
  await expect(page.getByRole('heading', { name: 'Central', exact: true })).toBeVisible();
});

test('página de texto que não existe avisa e leva à área do aluno', async ({ page }) => {
  await page.goto('guide/pagina-que-nao-existe');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver a área do aluno' })).toBeVisible();
});

test('navegação pelo cabeçalho troca a página e o título da aba', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('');
  await page.getByRole('navigation').getByRole('link', { name: 'Aluno', exact: true }).click();
  await expect(page).toHaveURL(/\/guide$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Área do aluno' })).toBeVisible();
  await expect(page).toHaveTitle('Área do aluno · Grêmio Politécnico');

  // Sobre fica no rodapé; Funcionalidades, dentro dele.
  await page.getByRole('contentinfo').getByRole('link', { name: 'Sobre o site' }).click();
  await expect(page).toHaveURL(/\/guide\/about$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sobre' })).toBeVisible();
  await expect(page).toHaveTitle('Sobre · Grêmio Politécnico');
});

test('teclado: a primeira tecla Tab chega num link do cabeçalho', async ({ page }) => {
  await page.goto('');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus');
  await expect(focused).toHaveAttribute('href', /.+/);
});

test('endereço inexistente mostra a página 404 própria', async ({ page }) => {
  const errors = collectErrors(page, /\/nao-existe$/);
  const response = await page.goto('nao-existe');
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
  ).toBeVisible();
  await expect(page).toHaveTitle('Página não encontrada · Grêmio Politécnico');
  await page.screenshot({ path: 'screenshots/web/404-1280.png' });

  await page.getByRole('link', { name: 'Voltar para o início' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Grêmio Politécnico' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('produção sem source maps e sem a página _sitemap do Expo', async ({ request, baseURL }) => {
  expect((await request.get('_sitemap')).status()).toBe(404);

  // Source map exposto entrega o código-fonte original; o JavaScript não pode apontar para um.
  const html = await (await request.get('')).text();
  const scripts = [...html.matchAll(/<script[^>]* src="([^"]+)"/g)].map((match) => match[1]);
  expect(scripts.length).toBeGreaterThan(0);
  for (const src of scripts) {
    const js = await (await request.get(new URL(src, baseURL).href)).text();
    expect(js, src).not.toContain('sourceMappingURL');
  }
});
