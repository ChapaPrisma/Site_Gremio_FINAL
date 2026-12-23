import { expect, test } from '@playwright/test';

import { SHOW_FUJAS } from '../src/constants/flags';

// Raio-X, banco de questões e simulado de uma prova do Fuja (Cálculo II, a matéria com as
// questões já no banco), e o uso sem internet.

test.skip(!SHOW_FUJAS, 'O Fuja está oculto (src/constants/flags.ts).');

const storage = 'https://pltakuckkespejbqgviw.supabase.co/storage/v1/object/public/fujas/';

test('raio-x: a matéria leva à prova, com as contas e os avisos', async ({ page }) => {
  await page.goto('fujas/calculo-2');
  await page.getByRole('link', { name: 'Raio-X, banco de questões e simulado da P2' }).click();
  await expect(page).toHaveURL(/\/fujas\/calculo-2\/p2$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cálculo II: Raio-X da P2' }),
  ).toBeVisible();
  await expect(page).toHaveTitle('Cálculo II: Raio-X da P2 · Grêmio Politécnico');
  await expect(page.getByText('Baseado em 5 provas: 2025, 2024, 2023, 2022 e 2019.')).toBeVisible();
  await expect(page.getByText(/os números abaixo mostram o que caiu nessas provas/)).toBeVisible();
  await expect(page.getByText('A lista de tópicos e padrões ainda é uma proposta')).toBeVisible();
  // Lagrange só caiu em 2022: uma de cinco provas.
  await expect(
    page
      .getByRole('list', { name: /^Tópicos/ })
      .getByRole('listitem')
      .filter({ hasText: 'Multiplicadores de Lagrange' }),
  ).toContainText('Em 1 de 5 provas');
});

test('raio-x: poucas provas avisam, e o peso diz quantas provas informam o valor', async ({
  page,
}) => {
  await page.goto('fujas/calculo-2/p3');
  await expect(page.getByText('Poucas provas, tendência fraca.')).toBeVisible();
  await expect(page.getByText(/só 1 das 3 provas informa o valor de cada questão/)).toBeVisible();
});

test('banco: filtro por tópico e por padrão, com o PDF na página da questão', async ({ page }) => {
  await page.goto('fujas/calculo-2/p2');
  await page
    .getByRole('radiogroup', { name: 'Tópico' })
    .getByRole('radio', { name: 'Multiplicadores de Lagrange' })
    .click();
  await expect(page.getByText('1 questão', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Enunciado: 2022, questão 4, página 1, PDF' }),
  ).toHaveAttribute('href', `${storage}calculo-2/p2/MAT2454-2022-P2_enunciado.pdf#page=1`);
  await expect(
    page.getByRole('link', { name: 'Resolução: 2022, questão 4, página 3, PDF' }),
  ).toHaveAttribute('href', `${storage}calculo-2/p2/MAT2454-2022-P2_resolucao.pdf#page=3`);

  await page
    .getByRole('radiogroup', { name: 'Tópico' })
    .getByRole('radio', { name: 'Todos' })
    .click();
  await page
    .getByRole('radiogroup', { name: 'Padrão' })
    .getByRole('radio', { name: 'Derivada pela definição' })
    .click();
  await expect(page.getByText('Como reconhecer:')).toBeVisible();
  await expect(page.getByText('3 questões', { exact: true })).toBeVisible();
});

test('simulado: escolhe a prova, conta o tempo dela e no fim abre a resolução', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('fujas/calculo-2/p3');
  const papers = page.getByRole('radiogroup', { name: 'Prova do simulado' });
  await papers.getByRole('radio', { name: '2024' }).click();
  await expect(page.getByText('120 min (o tempo desta prova)')).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText('2:00:00');
  await expect(page.getByRole('link', { name: 'Abrir o enunciado de 2024, PDF' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Abrir a resolução/ })).toHaveCount(0);

  await page.getByRole('button', { name: 'Começar' }).click();
  await page.clock.fastForward('30:00');
  await expect(page.getByRole('timer')).toHaveText('1:30:00');

  // O simulado fica no aparelho: recarregar a página não o perde.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();

  await page.clock.fastForward('01:30:00');
  await expect(page.getByText('Tempo esgotado.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Abrir a resolução de 2024, PDF' })).toHaveAttribute(
    'href',
    `${storage}calculo-2/p3/MAT2454-2024-P3_resolucao.pdf`,
  );
  await page.getByRole('button', { name: 'Novo simulado' }).click();
  await expect(page.getByRole('timer')).toHaveCount(0);
});

test('simulado: prova sem duração usa a das outras provas e deixa ajustar', async ({ page }) => {
  await page.goto('fujas/calculo-2/p3');
  await page
    .getByRole('radiogroup', { name: 'Prova do simulado' })
    .getByRole('radio', { name: '2025' })
    .click();
  await expect(page.getByText(/120 min \(esta prova não informa a duração/)).toBeVisible();
  await page.getByRole('button', { name: 'Menos 10 minutos' }).click();
  await expect(page.getByRole('timer')).toHaveText('1:50:00');
});

test('raio-x: sem internet, mostra a cópia guardada', async ({ page, context }) => {
  await page.goto('fujas/calculo-2/p2');
  await expect(page.getByRole('heading', { level: 2, name: 'Banco de questões' })).toBeVisible();
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: 'Banco de questões' })).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando a cópia salva')).toBeVisible({
    timeout: 15_000,
  });
});

test('raio-x: prova sem questões analisadas avisa', async ({ page }) => {
  await page.goto('fujas/calculo-2/p9');
  await expect(page.getByRole('heading', { level: 1, name: 'Prova não encontrada' })).toBeVisible();
});
