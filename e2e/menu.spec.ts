import { expect, test, type Page } from '@playwright/test';

import { playBracket, seed } from '../src/lib/knockout';
import { isClosedMeal, orLabel, plainNote, trayOf } from '../src/lib/tray';

// Cardápio: a bandeja, o mata-mata da semana e os parâmetros do endereço. As linhas do banco são
// simuladas, na ordem em que a USP publica.

const lunch = (main: string, vegetarian: string) => [
  'Arroz / Feijão',
  main,
  `Opção: ${vegetarian}`,
  'Guarnição de teste',
  'Salada de teste',
  'Sobremesa de teste',
  'Minipão / Refresco',
];

test.describe('cardápio: separar as partes', () => {
  test('a ordem de sempre vira bandeja', () => {
    expect(trayOf(lunch('Prato A', 'PVT de teste'))).toEqual({
      rice: 'Arroz e feijão',
      main: 'Prato A',
      vegetarian: 'PVT de teste',
      side: 'Guarnição de teste',
      salad: 'Salada de teste',
      dessert: 'Sobremesa de teste',
    });
  });

  test('fora da ordem, não adivinha', () => {
    expect(trayOf(['Prato A', 'Arroz'])).toBeNull();
    expect(trayOf([])).toBeNull();
  });

  test('"Fechado" escrito no lugar do prato conta como fechado', () => {
    expect(isClosedMeal(['Fechado'], false)).toBe(true);
    expect(isClosedMeal(['FECHADO.'], false)).toBe(true);
    expect(isClosedMeal(['Prato A'], false)).toBe(false);
    expect(isClosedMeal([], true)).toBe(true);
  });

  test('a opção sem carne entra na frase, e sigla continua em maiúscula', () => {
    expect(orLabel('Lentilha de teste')).toBe('ou lentilha de teste');
    expect(orLabel('PVT de teste')).toBe('ou PVT de teste');
  });
});

const menu = (date: string, items: string[], meal = 'lunch') => ({
  date,
  meal,
  items,
  is_closed: false,
  calories: null,
  note: null,
  week_note: null,
});

async function mockMenus(page: Page) {
  // Segunda-feira, 1º de março de 2027, dez da manhã em São Paulo.
  await page.clock.setFixedTime(new Date('2027-03-01T10:00:00-03:00'));
  await page.route('**/rest/v1/restaurants?*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify([
        {
          id: 6,
          name: 'Central',
          menu_checked_at: '2027-03-01T09:00:00Z',
          restaurant_hours: [
            { weekday: 1, meal: 'lunch', opens_at: '11:00:00', closes_at: '14:00:00' },
          ],
          menus: [
            menu('2027-03-01', lunch('Prato A', 'PVT A')),
            menu('2027-03-02', lunch('Prato B', 'PVT B')),
          ],
        },
        {
          id: 7,
          name: 'Prefeitura',
          menu_checked_at: null,
          restaurant_hours: [],
          menus: [
            menu('2027-03-01', ['Fechado']),
            menu('2027-03-02', lunch('Prato C', 'PVT C'), 'dinner'),
            menu('2027-03-03', lunch('Prato D', 'PVT D')),
          ],
        },
      ]),
    }),
  );
}

test('cardápio: o recado da USP sai sem os asteriscos', () => {
  expect(plainNote('Texto um.\n\n**Texto dois.**')).toBe('Texto um.\nTexto dois.');
  expect(plainNote('  ')).toBeNull();
  expect(plainNote(null)).toBeNull();
});

test('cardápio: bandeja do dia, e o fechado não aparece como prato', async ({ page }) => {
  await mockMenus(page);
  await page.goto('menu');
  await expect(page.getByRole('heading', { name: 'Central', exact: true })).toBeVisible();
  await expect(page.getByText('Almoço, hoje, das 11h às 14h')).toBeVisible();
  const dishes = page.getByRole('listitem');
  await expect(dishes.filter({ hasText: 'Prato A' })).toContainText('ou PVT A');
  await expect(dishes.filter({ hasText: 'Sobremesa de teste' })).toBeVisible();

  const other = page.getByRole('button', { name: /Prefeitura/ });
  await expect(other).toContainText('Fechado');
  await other.click();
  await expect(page.getByRole('heading', { name: 'Prefeitura', exact: true })).toBeVisible();
  await expect(page.getByText('Prefeitura: sem almoço neste dia.')).toBeVisible();
  // A tela volta à bandeja, com o foco nela, e a escolha fica no endereço.
  await expect(page.getByRole('heading', { name: 'Prefeitura', exact: true })).toBeInViewport();
  await expect(page.locator('.focus-target:focus')).toContainText('Prefeitura');
  await expect(page).toHaveURL(/[?&]restaurant=7/);

  // Sem nada na bandeja, o caminho é a próxima refeição publicada.
  await page.getByRole('button', { name: 'Almoço amanhã: Central' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Prato B' }).first()).toBeVisible();
});

test('cardápio: o endereço abre no dia, na refeição e no bandejão pedidos', async ({ page }) => {
  await mockMenus(page);
  await page.goto('menu?day=2027-03-02&meal=dinner&restaurant=7');
  await expect(page.getByRole('heading', { name: 'Prefeitura', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Jantar' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Prato C')).toBeVisible();
});

test('cardápio: o caminho até o bandejão escolhido leva à maquete', async ({ page }) => {
  await mockMenus(page);
  await page.goto('menu?day=2027-03-02&meal=dinner&restaurant=7');
  await expect(
    page.getByRole('heading', { name: 'Como chegar ao bandejão Prefeitura' }),
  ).toBeVisible();
  await expect(page.getByText(/^\d+ min a pé do Biênio$/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver o caminho em 3D' })).toHaveAttribute(
    'href',
    /\/guide\/campus\?to=restaurant-7$/,
  );
});

test('cardápio: o mata-mata vai até um prato e leva à bandeja dele', async ({ page }) => {
  await mockMenus(page);
  await page.goto('menu');
  // Quatro pratos na semana: a disputa começa na semifinal.
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByText('Semifinal, jogo 1 de 2')).toBeVisible();
  const first = page
    .getByRole('group', { name: 'Escolha uma das duas' })
    .getByRole('button')
    .first();
  await first.click();
  await expect(page.getByText('Semifinal, jogo 2 de 2')).toBeVisible();
  // Dá para voltar atrás.
  await page.getByRole('button', { name: 'Voltar uma escolha' }).click();
  await expect(page.getByText('Semifinal, jogo 1 de 2')).toBeVisible();
  await first.click();
  await first.click();
  await expect(page.getByText('Final', { exact: true })).toBeVisible();
  const name = (await first.textContent())!.match(/Prato [ABCD]/)![0];
  await first.click();
  await expect(page.getByRole('heading', { level: 3, name })).toBeVisible();
  await expect(page.locator('.focus-target:focus')).toContainText(name);
  await page.getByRole('button', { name: 'Ver na bandeja' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: name }).first()).toBeInViewport();
});

test('grupos: o mata-mata começa com todos, para em qualquer jogo e segue até o fim', async ({
  page,
}) => {
  await page.goto('guide/extension-groups');
  const start = page.getByRole('button', { name: /^Começar com \d+$/ });
  const total = Number((await start.textContent())!.match(/\d+/)![0]);
  await start.click();
  const pair = page.getByRole('group', { name: 'Escolha uma das duas' });
  const choose = async (times: number) => {
    for (let match = 0; match < times; match++) await pair.getByRole('button').first().click();
  };
  // Cada jogo tira um: com quatro na disputa, é a semifinal.
  await choose(total - 4);
  await expect(page.getByText('Semifinal, jogo 1 de 2')).toBeVisible();
  await page.getByRole('button', { name: 'Parar por aqui' }).click();
  await expect(page.getByText('Resta escolher entre 4')).toBeVisible();
  await expect(page.locator('.focus-target:focus').getByRole('listitem')).toHaveCount(4);
  await page.getByRole('button', { name: 'Continuar de onde parei' }).click();
  await choose(3);
  await expect(pair).toHaveCount(0);
  await expect(page.locator('.focus-target:focus').getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Começar de novo' }).click();
  await expect(start).toBeVisible();
});

test('grupos: dá para escolher quem entra no mata-mata, um a um ou por área', async ({ page }) => {
  await page.goto('guide/extension-groups');
  await page.getByRole('radio', { name: 'Só os que eu marcar' }).click();
  await expect(page.getByRole('button', { name: 'Começar com 0' })).toBeDisabled();
  await page.getByRole('checkbox', { name: 'Turing USP' }).click();
  await page.getByRole('checkbox', { name: 'Skyrats' }).click();
  await page.getByRole('checkbox', { name: 'Poli Júnior' }).click();
  await page.getByRole('button', { name: 'Começar com 3' }).click();
  // Três na disputa: um passa direto, e a primeira fase tem um jogo só.
  await expect(page.getByText('Semifinal, jogo 1 de 1')).toBeVisible();
});

test('grupos: o azulejo do painel vira e mostra o logo; na lista, o logo vem na frente', async ({
  page,
}) => {
  await page.goto('guide/extension-groups');
  const tile = page.locator('.wall-tile .flip-tile').first();
  const back = tile.locator('.flip-back');
  await expect(back).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
  await tile.hover();
  await expect(back).toHaveCSS('transform', 'none');
  await expect(back.locator('img')).toHaveAttribute('src', /groups/);
  const row = page.getByRole('listitem').locator('.flip-tile').first();
  await expect(row.locator('.flip-front img')).toHaveAttribute('src', /groups/);
});

test('mata-mata: as vagas nunca deixam um jogo vazio, e a conta fecha', () => {
  for (let size = 2; size <= 40; size++) {
    const slots = seed(Array.from({ length: size }, (_, index) => index + 1));
    const picks: number[] = [];
    for (let bracket = playBracket(slots, picks); bracket.next;) {
      const { round, game } = bracket.next;
      picks.push(bracket.rounds[round][game * 2 + 1]!);
      bracket = playBracket(slots, picks);
      expect(bracket.alive).toHaveLength(size - picks.length);
    }
    expect(picks).toHaveLength(size - 1);
  }
});
