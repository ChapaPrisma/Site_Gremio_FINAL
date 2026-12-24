import { expect, test } from '@playwright/test';

import { SHOW_FUJAS } from '../src/constants/flags';

// A busca de disciplinas e a ficha de cada uma, com os dados do banco (copiados do JupiterWeb),
// o link a partir do Fuja e o uso sem internet. A lógica da busca tem testes próprios, sem
// navegador, em discipline-search.spec.ts.

test('disciplinas: antes de buscar, o 1º semestre de cada curso', async ({ page }) => {
  await page.goto('guide/disciplines');
  await expect(
    page.getByRole('heading', { level: 2, name: '1º semestre de cada curso' }),
  ).toBeVisible();
  // Um curso por vez, escolhido na lista.
  await page.getByRole('radio', { name: 'Engenharia Civil' }).click();
  await expect(page.getByRole('heading', { level: 3, name: 'Engenharia Civil' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1);
  await expect(
    page.getByRole('link', { name: 'Introdução à Engenharia Civil', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Não foi possível carregar as disciplinas')).toHaveCount(0);
});

test('disciplinas: busca com apelido, a busca fica no endereço e leva à ficha', async ({
  page,
}) => {
  await page.goto('guide/disciplines');
  await expect(page.getByRole('radio', { name: 'Engenharia Civil' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Código ou nome da disciplina' }).fill('calc 2');
  await expect(page.getByText(/disciplinas? (mais próximas|encontradas?)/)).toBeVisible();
  const first = page.getByRole('listitem').first();
  await expect(first).toContainText('Cálculo Diferencial e Integral II');
  await expect(first).toContainText('MAT2454');
  await expect(page).toHaveURL(/[?&]q=calc(\+|%20)2/);

  await first.getByRole('link').click();
  await expect(page).toHaveURL(/\/guide\/disciplines\/MAT2454$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cálculo Diferencial e Integral II' }),
  ).toBeVisible();
  await expect(page).toHaveTitle('Cálculo Diferencial e Integral II · Grêmio Politécnico');
});

test('disciplinas: busca sem resultado avisa', async ({ page }) => {
  await page.goto('guide/disciplines?q=xqzwv');
  await expect(page.getByText('Nenhuma disciplina com esse código ou nome')).toBeVisible();
});

test('disciplinas: a ficha tem a ementa, onde é dada e o link para o JupiterWeb', async ({
  page,
}) => {
  await page.goto('guide/disciplines/0313101');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Introdução à Engenharia Civil' }),
  ).toBeVisible();
  for (const name of ['Onde é dada', 'No 1º semestre de', 'Do que trata', 'Avaliação']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(page.getByText('Engenharia Civil e Ambiental (Paula Souza)')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ficha no JupiterWeb' })).toHaveAttribute(
    'href',
    'https://uspdigital.usp.br/jupiterweb/obterDisciplina?sgldis=0313101',
  );
  await expect(page.getByText(/Copiada do JupiterWeb em \d{2}\/\d{2}\/\d{4}/)).toBeVisible();
});

test('disciplinas: a ficha não baixa o catálogo inteiro', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/rest/v1/')) requests.push(request.url());
  });
  await page.goto('guide/disciplines/0313101');
  await expect(page.getByRole('heading', { level: 2, name: 'No 1º semestre de' })).toBeVisible();
  expect(requests.filter((url) => url.includes('/rest/v1/courses'))).toEqual([]);
  expect(requests.filter((url) => url.includes('/rest/v1/disciplines'))).toHaveLength(1);
});

test('disciplinas: sigla que não está no catálogo avisa', async ({ page }) => {
  await page.goto('guide/disciplines/ZZZ9999');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Disciplina não encontrada' }),
  ).toBeVisible();
  await page.getByRole('link', { name: '← Disciplinas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Disciplinas' })).toBeVisible();
});

test('disciplinas: a matéria do Fuja leva à ficha pelo código', async ({ page }) => {
  test.skip(!SHOW_FUJAS, 'O Fuja está oculto (src/constants/flags.ts).');
  await page.goto('fujas/calculo-2');
  const link = page.getByRole('link', { name: 'Ficha da disciplina' });
  await expect(link).toHaveAttribute('href', /\/guide\/disciplines\/MAT2454$/);
  await link.click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cálculo Diferencial e Integral II' }),
  ).toBeVisible();
});

test('disciplinas: a área do aluno tem o link para a busca', async ({ page }) => {
  await page.goto('guide');
  await page
    .getByRole('main')
    .getByRole('link', { name: /^Disciplinas/ })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Disciplinas' })).toBeVisible();
});

test('disciplinas: sem internet, a busca e a ficha já aberta usam a cópia', async ({
  page,
  context,
}) => {
  await page.goto('guide/disciplines/0313101');
  await expect(page.getByRole('heading', { level: 2, name: 'Do que trata' })).toBeVisible();
  await page.goto('guide/disciplines');
  await expect(page.getByRole('radio', { name: 'Engenharia Civil' })).toBeVisible();

  // Corta só o acesso ao banco: o site carrega, o Supabase não responde.
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  await page.getByRole('searchbox', { name: 'Código ou nome da disciplina' }).fill('mecflu');
  await expect(page.getByRole('listitem').first()).toContainText('Mecânica dos Fluidos');
  await expect(page.getByText('Sem conexão: buscando na lista salva')).toBeVisible({
    timeout: 15_000,
  });

  await page.goto('guide/disciplines/0313101');
  await expect(page.getByRole('heading', { level: 2, name: 'Do que trata' })).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando a ficha salva')).toBeVisible({
    timeout: 15_000,
  });
});

test('disciplinas: sem internet, a ficha nunca aberta usa o catálogo salvo pela busca', async ({
  page,
  context,
}) => {
  await page.goto('guide/disciplines');
  await expect(page.getByRole('radio', { name: 'Engenharia Civil' })).toBeVisible();

  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.goto('guide/disciplines/MAT2453');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cálculo Diferencial e Integral I' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'No 1º semestre de' })).toBeVisible();
  await expect(
    page.getByText('Sem conexão: a ficha desta disciplina precisa de internet'),
  ).toBeVisible({ timeout: 15_000 });
});

test('disciplinas: sem internet e sem cópia, avisa o erro', async ({ page, context }) => {
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.goto('guide/disciplines');
  await expect(page.getByText('Não foi possível carregar as disciplinas')).toBeVisible({
    timeout: 15_000,
  });
});
