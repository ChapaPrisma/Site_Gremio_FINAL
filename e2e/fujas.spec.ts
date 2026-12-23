import { expect, test } from '@playwright/test';

import { SHOW_FUJAS } from '../src/constants/flags';

// A tela do Fuja: matérias por semestre, uma matéria com P2 e P3 e os links dos PDFs no
// Storage, e o uso sem internet (com e sem a cópia guardada no aparelho).

test.skip(!SHOW_FUJAS, 'O Fuja está oculto (src/constants/flags.ts).');

const storage = 'https://pltakuckkespejbqgviw.supabase.co/storage/v1/object/public/fujas/';

test('fujas: matérias por semestre, com link para cada uma', async ({ page }) => {
  await page.goto('fujas');
  await expect(page.getByRole('heading', { level: 2, name: '2º semestre' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: '4º semestre' })).toBeVisible();
  await expect(
    page.getByText('MAT2454 · P2 e P3 · Comum a quase todas as engenharias'),
  ).toBeVisible();
  await expect(page.getByText(/^PSI3213 · .* · Elétrica e Computação$/)).toBeVisible();
  await expect(page.getByText('Não foi possível carregar as matérias')).toHaveCount(0);

  await page.getByRole('link', { name: 'Cálculo II', exact: true }).click();
  await expect(page).toHaveURL(/\/fujas\/calculo-2$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Cálculo II' })).toBeVisible();
  await expect(page).toHaveTitle('Cálculo II · Grêmio Politécnico');
});

test('fujas: uma matéria tem P2 e P3, e cada PDF aponta para o Storage', async ({ page }) => {
  await page.goto('fujas/calculo-2');
  await expect(page.getByRole('heading', { level: 2, name: 'P2' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'P3' })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Blocos por assunto' }).first(),
  ).toBeVisible();

  const solution = page.getByRole('link', { name: 'Resolução: 2024, P2, PDF' });
  await expect(solution).toHaveAttribute(
    'href',
    `${storage}calculo-2/p2/MAT2454-2024-P2_resolucao.pdf`,
  );
  await expect(solution).toHaveAttribute('target', '_blank');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Como ler uma resolução' }),
  ).toBeVisible();
  await expect(page.getByText('Armadilha:')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Guia da P3, PDF' })).toHaveAttribute(
    'href',
    `${storage}calculo-2/p3/MAT2454-P3-guia.pdf`,
  );

  // Abrir a tela não baixa nenhum PDF: só o catálogo.
  const pdfRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.pdf')) pdfRequests.push(request.url());
  });
  await page.reload();
  await expect(solution).toBeVisible();
  expect(pdfRequests).toEqual([]);
});

test('fujas: arquivo grande mostra o tamanho, e a ressalva da prova aparece', async ({ page }) => {
  await page.goto('fujas/circuitos-2');
  await expect(
    page.getByRole('link', { name: 'Resolução: Questões avulsas, P3, PDF de 2,6 MB' }),
  ).toBeVisible();
  await expect(page.getByText('Prova parcial: só as 2 discursivas.')).toBeVisible();
});

test('fujas: matéria que não existe avisa e leva à lista', async ({ page }) => {
  await page.goto('fujas/materia-que-nao-existe');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Matéria não encontrada' }),
  ).toBeVisible();
  await page.getByRole('link', { name: '← Fujas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Fujas' })).toBeVisible();
});

test('fujas: sem internet, mostra a cópia guardada', async ({ page, context }) => {
  await page.goto('fujas/calculo-2');
  await expect(page.getByRole('heading', { level: 2, name: 'P3' })).toBeVisible();

  // Corta só o acesso ao banco: o site carrega, o Supabase não responde.
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: 'P3' })).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando a lista salva')).toBeVisible({
    timeout: 15_000,
  });
  // A cópia guardada serve para as outras matérias também.
  await page.getByRole('link', { name: '← Fujas' }).click();
  await page.getByRole('link', { name: 'Física IV', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Física IV' })).toBeVisible();
});

test('fujas: sem internet e sem cópia, avisa o erro', async ({ page, context }) => {
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.goto('fujas');
  await expect(page.getByText('Não foi possível carregar as matérias')).toBeVisible({
    timeout: 15_000,
  });
});
