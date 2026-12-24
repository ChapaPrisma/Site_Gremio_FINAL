import { expect, test, type Page } from '@playwright/test';

import { createGame, flick, isMoving, step, type Spot } from '../src/lib/button-football';

// Futebol de botão: a física, sem navegador, e o campo da página 404 e de /guide/button-football.

const formation: Spot[] = [[0.5, 0.5]];

// Joga até tudo parar. O limite evita um teste preso se a física nunca parar.
function play(game: ReturnType<typeof createGame>) {
  const goals: string[] = [];
  for (let frame = 0; frame < 2000 && isMoving(game); frame++) {
    const goal = step(game, 1 / 60);
    if (goal) goals.push(goal);
  }
  return goals;
}

test.describe('futebol de botão: física', () => {
  test('puxar para trás chuta para a frente, e tudo para dentro do campo', () => {
    const game = createGame(1200, 528, formation);
    const [disc] = game.discs;
    const { x } = disc;
    flick(disc, -60, 0);
    expect(disc.vx).toBeGreaterThan(0);
    play(game);
    expect(isMoving(game)).toBe(false);
    expect(disc.x).toBeGreaterThan(x);
    for (const body of [disc, game.ball]) {
      expect(body.x).toBeGreaterThanOrEqual(body.r - 1);
      expect(body.x).toBeLessThanOrEqual(game.width - body.r + 1);
      expect(body.y).toBeGreaterThanOrEqual(body.r - 1);
      expect(body.y).toBeLessThanOrEqual(game.height - body.r + 1);
    }
  });

  test('bola no gol conta ponto e volta para o lugar', () => {
    const game = createGame(1200, 528, formation);
    // Longe do goleiro, que fica no meio.
    game.keeper.phase = -Math.PI / 2;
    const start = { x: game.ball.x, y: game.ball.y };
    Object.assign(game.ball, { x: 1100, y: 264 + game.goal * 0.4, vx: 1500, vy: 0 });
    expect(play(game)).toEqual(['us']);
    expect(game.score).toEqual([1, 0]);
    expect({ x: game.ball.x, y: game.ball.y }).toEqual(start);
  });

  test('bola no próprio gol é ponto do outro time', () => {
    const game = createGame(350, 567, formation);
    Object.assign(game.ball, { x: 175, y: 520, vx: 0, vy: 1500 });
    expect(play(game)).toEqual(['them']);
    expect(game.score).toEqual([0, 1]);
  });
});

async function openPitch(page: Page) {
  await page.goto('guide/button-football');
  const disc = page.getByRole('link', { name: 'Grupos', exact: true });
  await expect(disc).toBeVisible();
  await disc.scrollIntoViewIfNeeded();
  return disc;
}

test.describe('futebol de botão: campo', () => {
  test('tocar num botão abre a página dele', async ({ page }) => {
    const disc = await openPitch(page);
    await disc.click();
    await expect(page).toHaveURL(/\/guide\/extension-groups$/);
  });

  test('pelo teclado, Enter também abre', async ({ page }) => {
    const disc = await openPitch(page);
    await disc.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/guide\/extension-groups$/);
  });

  test('puxar e soltar chuta, sem sair da página; o botão arruma o time', async ({ page }) => {
    const disc = await openPitch(page);
    const before = (await disc.boundingBox())!;
    const x = before.x + before.width / 2;
    const y = before.y + 20;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 40, y, { steps: 4 });
    await page.mouse.move(x - 90, y, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => (await disc.boundingBox())!.x).toBeGreaterThan(before.x + 40);
    await expect(page).toHaveURL(/\/guide\/button-football$/);

    await page.getByRole('button', { name: 'Arrumar os botões' }).click();
    await expect
      .poll(async () => Math.abs((await disc.boundingBox())!.x - before.x))
      .toBeLessThan(2);
  });
});
