import { expect, test, type Page } from '@playwright/test';

import { walkingRoutesFrom } from '../src/lib/campus-routes';
import { parsePath, toShapes } from '../src/lib/campus-scene/geometry';
import { placeLabels, type LabelBox } from '../src/lib/campus-scene/labels';
import { positionOn, trackInside } from '../src/lib/campus-scene/route';
import { skyAt } from '../src/lib/campus-scene/sky';
import { bienio, poliBuildings } from '../src/lib/poli-buildings';

// Campus em 3D: primeiro as contas da maquete, sem navegador; depois a tela, com bandejões e linhas
// simulados. O WebGL roda por software (SwiftShader), para o teste valer em máquina sem placa de vídeo.
test.use({
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
});
// Sem placa de vídeo, a primeira imagem da maquete pode levar alguns segundos.
const slow = expect.configure({ timeout: 20_000 });

function mockTable(page: Page, table: string, rows: unknown[]) {
  return page.route(`**/rest/v1/${table}?*`, (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(rows),
    }),
  );
}

// Segunda-feira, 1º de março de 2027.
const date = '2027-03-01';
const hours = (meal: string, opens_at: string, closes_at: string) => ({
  weekday: 1,
  meal,
  opens_at,
  closes_at,
});
const restaurants = [
  {
    id: 6,
    name: 'Central',
    restaurant_hours: [
      hours('lunch', '11:00:00', '14:00:00'),
      hours('dinner', '17:30:00', '19:45:00'),
    ],
    menus: [
      { date, meal: 'lunch', items: ['Prato de teste'], is_closed: false },
      { date, meal: 'dinner', items: ['Jantar de teste'], is_closed: false },
    ],
  },
  {
    id: 8,
    name: 'Física',
    restaurant_hours: [hours('lunch', '11:00:00', '14:00:00')],
    menus: [{ date, meal: 'lunch', items: [], is_closed: true }],
  },
  {
    id: 7,
    name: 'Prefeitura',
    restaurant_hours: [hours('lunch', '11:00:00', '14:00:00')],
    menus: [],
  },
];

const line = (id: string, stop: string) => ({
  id,
  name: 'Linha de teste',
  line_group: 'weekday',
  position: 1,
  days: 'Dias de teste',
  hours: 'Horas de teste',
  frequency: null,
  summary: `Resumo de teste da ${id}.`,
  directions: [
    {
      headsign: 'Teste',
      segments: [
        [
          [-23.5567, -46.7335],
          [-23.5578, -46.7323],
          [-23.5592, -46.7265],
        ],
      ],
      stops: [{ name: stop, lat: -23.5578, lon: -46.7323 }],
    },
  ],
  gtfs_valid_until: null,
});

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

// Abre a tela ao meio-dia de uma segunda-feira letiva. Conta os desenhos do WebGL em window.draws.
async function openCampus(page: Page, path = 'guide/campus') {
  await page.clock.setFixedTime(new Date(`${date}T12:00:00-03:00`));
  await mockTable(page, 'restaurants', restaurants);
  await mockTable(page, 'bus_lines', [line('8084-10', 'Biênio'), line('8083-10', 'Reitoria')]);
  await page.addInitScript(() => {
    const counter = window as unknown as { draws: number };
    counter.draws = 0;
    const context = WebGL2RenderingContext.prototype;
    const draw = context.drawArrays;
    context.drawArrays = function (...args) {
      counter.draws++;
      return draw.apply(this, args);
    };
  });
  await page.goto(path);
}

const scene = (page: Page) => page.getByRole('application', { name: /Maquete/ });
const draws = (page: Page) => page.evaluate(() => (window as unknown as { draws: number }).draws);

async function drawsWhileIdle(page: Page) {
  // Espera a câmera chegar e as figuras da fila carregarem.
  await page.waitForTimeout(2500);
  const before = await draws(page);
  await page.waitForTimeout(1000);
  return (await draws(page)) - before;
}

test.describe('maquete: contas', () => {
  test('lê o caminho SVG e separa os pátios dos prédios', () => {
    const rings = parsePath('M0 0l10 0l0 10l-10 0zM2 2l2 0l0 2l-2 0zM20 0L30 0L30 10z');
    expect(rings).toHaveLength(3);
    expect(rings[0][2]).toEqual({ x: 10, y: 10 });
    const shapes = toShapes(rings);
    expect(shapes).toHaveLength(2);
    expect(shapes[0].holes).toHaveLength(1);
  });

  test('etiquetas não se cobrem, e a de maior prioridade tem lugar', () => {
    const labels: LabelBox[] = Array.from({ length: 12 }, (_, i) => ({
      id: String(i),
      x: 200 + (i % 4) * 25,
      y: 200 + i * 6,
      width: 80,
      height: 24,
      priority: i === 5 ? 3 : 1,
    }));
    const placed = placeLabels(labels, 400, 400);
    expect(placed[0].id).toBe('5');
    for (const a of placed) {
      for (const b of placed) {
        if (a === b) continue;
        const apart = Math.abs(a.left - b.left) >= 80 || Math.abs(a.top - b.top) >= 24;
        expect(apart).toBe(true);
      }
    }
  });

  test('o trajeto é cortado na borda do campus, e o ônibus dá a volta nele', () => {
    const track = trackInside(
      [
        [
          { x: -200, y: 0 },
          { x: 200, y: 0 },
        ],
      ],
      ({ x }) => x >= -100,
    );
    expect(track.length).toBeGreaterThan(290);
    expect(track.length).toBeLessThanOrEqual(300);
    expect(positionOn(track, 0)!.x).toBeCloseTo(positionOn(track, track.length)!.x, 3);
    expect(positionOn(track, 100)!.x).toBeCloseTo(positionOn(track, 0)!.x + 100, 3);
  });

  test('ao meio-dia é dia, às 22h é noite, e às 18h escurece mais em junho', () => {
    expect(skyAt('2027-03-01', 12 * 60).daylight).toBe(1);
    expect(skyAt('2027-03-01', 22 * 60).daylight).toBe(0);
    expect(skyAt('2027-06-21', 18 * 60).daylight).toBeLessThan(
      skyAt('2026-12-21', 18 * 60).daylight,
    );
  });
});

test.describe('caminho a pé: contas', () => {
  const from = bienio.position;
  const cepeusp = [-23.56202, -46.71757] as const;
  const restaurants = [
    [-23.55992, -46.72115],
    [-23.56074, -46.7356],
    [-23.56348, -46.7256],
    [-23.55905, -46.73953],
  ] as const;

  test('chega a todos os lugares da maquete, sem atalho impossível', () => {
    const routeTo = walkingRoutesFrom(from)!;
    const buildings = poliBuildings.map(({ position }) => position);
    for (const position of [...restaurants, cepeusp, ...buildings]) {
      const straight = Math.hypot(
        (position[0] - from[0]) * 110540,
        (position[1] - from[1]) * 102040,
      );
      const { meters, points, minutes } = routeTo(position);
      expect(meters).toBeGreaterThanOrEqual(straight * 0.999);
      expect(meters).toBeLessThan(straight * 1.8 + 60);
      expect(minutes).toBe(Math.max(1, Math.round(meters / 75)));
      expect(points[0]).toEqual(from);
      expect(points.at(-1)).toEqual(position);
    }
  });

  test('a ida e a volta têm o mesmo tamanho', () => {
    const there = walkingRoutesFrom(from)!(cepeusp).meters;
    const back = walkingRoutesFrom(cepeusp)!(from).meters;
    expect(back).toBeCloseTo(there, 3);
  });

  test('longe do campus não há caminho', () => {
    expect(walkingRoutesFrom([-23.5, -46.6])).toBeNull();
  });
});

test.describe('campus em 3D: tela', () => {
  test('abre com a maquete, sem erro no console, e parada não desenha nada', async ({ page }) => {
    const errors = collectErrors(page);
    await openCampus(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Campus em 3D' })).toBeVisible();
    await expect(page).toHaveTitle('Campus em 3D · Grêmio Politécnico');
    await slow(scene(page)).toBeVisible();
    await slow(page.locator('[data-place="bienio"]')).toBeVisible();
    await expect(page.getByRole('link', { name: 'colaboradores do OpenStreetMap' })).toBeVisible();
    expect(await draws(page)).toBeGreaterThan(0);
    expect(await drawsWhileIdle(page)).toBe(0);
    expect(errors).toEqual([]);
  });

  test('a hora abre e fecha os bandejões, pelo teclado também', async ({ page }) => {
    await openCampus(page);
    const now = page.getByRole('button', { name: 'Agora' });
    await expect(page.getByRole('heading', { name: 'Bandejões às 12h' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Central/ })).toContainText('Almoço até 14h');
    await expect(page.getByRole('button', { name: /^Física/ })).toContainText(
      'Fechado hoje, segundo a USP',
    );
    await expect(page.getByRole('button', { name: /^Prefeitura/ })).toContainText(
      'Sem cardápio publicado hoje',
    );
    await expect(now).toBeDisabled();

    const slider = page.getByRole('slider', { name: 'Hora do dia' });
    await slider.fill(String(15 * 60));
    await expect(slider).toHaveAttribute('aria-valuetext', '15h');
    await expect(page.getByRole('button', { name: /^Central/ })).toContainText(
      'Abre às 17h30 (jantar)',
    );
    await slider.press('ArrowRight');
    await expect(page.getByRole('heading', { name: 'Bandejões às 15h05' })).toBeVisible();

    await slider.fill(String(18 * 60));
    await expect(page.getByRole('button', { name: /^Central/ })).toContainText('Jantar até 19h45');
    await now.click();
    await expect(page.getByRole('heading', { name: 'Bandejões às 12h' })).toBeVisible();
  });

  test('sem resposta do banco, diz que não há dado', async ({ page }) => {
    await openCampus(page);
    await page.unrouteAll();
    await page.route('**/rest/v1/**', (route) => route.abort());
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByText('Não foi possível carregar os horários')).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.locator('.campus-label', { hasText: 'Sem dado de horário' })).toHaveCount(4);
  });

  test('escolher uma linha põe no endereço, roda o ônibus e dá para parar', async ({ page }) => {
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    await page.getByRole('radio', { name: '8083-10' }).click();
    await expect(page).toHaveURL(/\?line=8083-10$/);
    await expect(page.getByText('Resumo de teste da 8083-10.')).toBeVisible();
    await expect(page.getByText('Não para na porta de nenhum prédio da Poli.')).toBeVisible();
    await expect(page.getByText('não é a posição ao vivo')).toBeVisible();
    // Sem placa de vídeo, como aqui, o ônibus espera a pessoa pedir.
    await page.getByRole('button', { name: 'Rodar o ônibus' }).click();
    const before = await draws(page);
    await expect.poll(() => draws(page)).toBeGreaterThan(before);
    await page.getByRole('button', { name: 'Parar o ônibus' }).click();
    expect(await drawsWhileIdle(page)).toBe(0);

    await page.getByRole('radio', { name: 'Nenhuma' }).click();
    await expect(page).toHaveURL(/guide\/campus$/);
    await expect(page.getByRole('button', { name: 'Rodar o ônibus' })).toHaveCount(0);
  });

  test('?line abre com a linha escolhida', async ({ page }) => {
    await openCampus(page, 'guide/campus?line=8084-10');
    await expect(page.getByRole('radio', { name: '8084-10' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(page.getByText('Paradas na porta de prédios da Poli: Biênio.')).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Paradas e horários de cada linha/ }),
    ).toHaveAttribute('href', /\/guide\/buses$/);
  });

  test('com movimento reduzido, o ônibus espera parado', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openCampus(page, 'guide/campus?line=8084-10');
    await expect(page.getByRole('button', { name: 'Rodar o ônibus' })).toBeVisible();
    expect(await drawsWhileIdle(page)).toBe(0);
  });

  test('prédio pela lista: a maquete vai até ele e mostra o nome inteiro', async ({ page }) => {
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    const row = page.getByRole('button', { name: /^Mecânica, Mecatrônica e Naval/ });
    await row.click();
    await expect(row).toHaveAttribute('aria-pressed', 'true');
    const label = page.locator('[data-place="mecanica"]');
    await expect(label).toHaveText('Mecânica, Mecatrônica e Naval');
    // Longe dos outros, a Química só aparece quando a câmera chega nela.
    const chemistry = page.locator('[data-place="quimica"]');
    await expect(chemistry).toBeHidden();
    await page.getByRole('button', { name: 'Química 16 min a pé' }).click();
    await expect(chemistry).toBeVisible();
  });

  test('tocar num prédio da maquete marca na lista', async ({ page }) => {
    await openCampus(page);
    const label = page.locator('[data-place="civil"]');
    await slow(label).toBeVisible();
    const box = (await label.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.getByRole('button', { name: /^Civil e Ambiental/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('tocar no chão traça o caminho até o bandejão mais perto, e dá para trocar o destino', async ({
    page,
  }) => {
    await openCampus(page);
    const label = page.locator('[data-place="civil"]');
    await slow(label).toBeVisible();
    // O chão ao lado do prédio da Civil.
    const box = (await label.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2 + 110, box.y + 60);
    await expect(page.getByText(/^\d+ min até o Bandejão/)).toBeVisible();
    await expect(page.getByText('É o bandejão mais perto', { exact: false })).toBeVisible();
    await slow(page.locator('[data-place="origin"]')).toBeVisible();

    await page.getByRole('radio', { name: /^CEPEUSP, \d+ min/ }).click();
    await expect(page.getByText(/^\d+ min até o CEPEUSP/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Abrir no Google Maps' })).toHaveAttribute(
      'href',
      /destination=-23\.56202,-46\.71757&travelmode=walking$/,
    );
    // Com o caminho aberto, um prédio da lista vira o destino.
    await page.getByRole('button', { name: /^Mecânica, Mecatrônica e Naval/ }).click();
    await expect(page.getByText(/^\d+ min até o prédio Mecânica/)).toBeVisible();

    await page.getByRole('button', { name: 'Apagar o caminho' }).click();
    await expect(page.getByText(/min até o/)).toHaveCount(0);
  });

  test('pelo teclado: sair de um prédio da lista', async ({ page }) => {
    await openCampus(page);
    await page.getByRole('button', { name: /^Química \d+ min a pé/ }).press('Enter');
    await page.getByRole('button', { name: 'Sair de: Química' }).press('Enter');
    await expect(page.getByText(/^\d+ min até o Bandejão Químicas/)).toBeVisible();
  });

  test('?to abre com o caminho do Biênio até o lugar', async ({ page }) => {
    const errors = collectErrors(page);
    await openCampus(page, 'guide/campus?to=restaurant-6');
    await expect(page.getByText(/^\d+ min até o Bandejão Central/)).toBeVisible();
    await expect(page.getByText(/saindo de: Biênio/)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('o CEPEUSP tem etiqueta e linha na lista', async ({ page }) => {
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    const row = page.getByRole('button', { name: /^CEPEUSP/ });
    await row.click();
    await expect(row).toHaveAttribute('aria-pressed', 'true');
    await slow(page.locator('[data-place="cepeusp"]')).toBeVisible();
  });

  test('a roda do mouse rola a página; com Ctrl, aproxima', async ({ page }) => {
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    const before = await drawsWhileIdle(page);
    expect(before).toBe(0);
    const box = (await scene(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 200);
    const heading = page.getByRole('heading', { level: 1 });
    const top = (await heading.boundingBox())!.y;
    const count = await draws(page);
    await page.mouse.wheel(0, 200);
    await expect.poll(async () => (await heading.boundingBox())!.y).toBeLessThan(top - 100);
    expect(await draws(page)).toBe(count);

    const scrolled = (await heading.boundingBox())!.y;
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -200);
    await page.keyboard.up('Control');
    await expect.poll(() => draws(page)).toBeGreaterThan(count);
    expect((await heading.boundingBox())!.y).toBe(scrolled);
  });

  test('no celular, um dedo na vertical rola a página, e de lado gira', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    const heading = page.getByRole('heading', { level: 1 });
    const label = page.locator('[data-place="civil"]');
    const box = (await scene(page).boundingBox())!;
    const touch = await context.newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      const x = Math.round(box.x + 180);
      const y = Math.round(box.y + 220);
      const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', step: number) =>
        touch.send('Input.dispatchTouchEvent', {
          type,
          touchPoints:
            type === 'touchEnd' ? [] : [{ x: x + (dx * step) / 12, y: y + (dy * step) / 12 }],
        });
      await send('touchStart', 0);
      for (let step = 1; step <= 12; step++) await send('touchMove', step);
      await send('touchEnd', 12);
    };

    const top = (await heading.boundingBox())!.y;
    const style = await label.getAttribute('style');
    await swipe(-120, 0);
    await expect.poll(() => label.getAttribute('style')).not.toBe(style);
    expect((await heading.boundingBox())!.y).toBe(top);

    // Espera a maquete terminar de girar antes de guardar a posição.
    expect(await drawsWhileIdle(page)).toBe(0);
    const turned = await label.getAttribute('style');
    await swipe(0, -150);
    await expect.poll(async () => (await heading.boundingBox())!.y).toBeLessThan(top - 100);
    expect(await label.getAttribute('style')).toBe(turned);
    await context.close();
  });

  test('setas giram a maquete pelo teclado', async ({ page }) => {
    await openCampus(page);
    const label = page.locator('[data-place="civil"]');
    await slow(label).toBeVisible();
    const before = await label.getAttribute('style');
    await scene(page).focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => label.getAttribute('style')).not.toBe(before);
  });

  test('sem WebGL: o mapa em 2D no lugar, sem baixar o three', async ({ page }) => {
    const errors = collectErrors(page);
    const scripts: string[] = [];
    page.on('request', (request) => scripts.push(request.url()));
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type]);
      } as typeof original;
    });
    await openCampus(page, 'guide/campus?line=8084-10');
    await expect(page.getByText('Este navegador não abriu a maquete em 3D.')).toBeVisible();
    await expect(page.getByRole('img', { name: /trajeto da linha 8084-10/ })).toBeVisible();
    await page.getByRole('button', { name: /^Minas e Petróleo/ }).click();
    await expect(page.locator('svg text', { hasText: 'Minas e Petróleo' }).first()).toBeVisible();
    expect(scripts.filter((url) => /\/scene-[^/]+\.js/.test(url))).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('contexto do WebGL perdido: volta o mapa, e dá para tentar de novo', async ({ page }) => {
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    await page.locator('.campus-canvas').evaluate((canvas: HTMLCanvasElement) => {
      canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    });
    await expect(page.getByRole('img', { name: /Mapa da Cidade Universitária/ })).toBeVisible();
    await page.getByRole('button', { name: 'Tentar de novo' }).click();
    await slow(scene(page)).toBeVisible();
  });

  test('o three só é baixado nesta página', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (request) => scripts.push(request.url()));
    const sceneScripts = () => scripts.filter((url) => /\/scene-[^/]+\.js/.test(url)).length;
    await page.goto('guide/buildings');
    await page.waitForLoadState('networkidle');
    expect(sceneScripts()).toBe(0);
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    expect(sceneScripts()).toBe(1);
  });

  test('sair da página e voltar não deixa erro nem maquete sobrando', async ({ page }) => {
    const errors = collectErrors(page);
    await openCampus(page);
    await slow(scene(page)).toBeVisible();
    await page.getByRole('link', { name: 'Endereços e cursos de cada prédio' }).click();
    // Pelo nome: o h1 desta página também serviria, e o teste voltaria antes de sair dela.
    await expect(
      page.getByRole('heading', { level: 1, name: 'Onde fica cada engenharia' }),
    ).toBeVisible();
    await page.goBack();
    await slow(scene(page)).toBeVisible();
    await expect(page.locator('.campus-canvas')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  for (const width of [375, 1024, 1440]) {
    test(`em ${width} px, nada passa da tela`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.setViewportSize({ width, height: 900 });
      await openCampus(page, 'guide/campus?line=8084-10');
      await slow(scene(page)).toBeVisible();
      const past = await page.evaluate(() =>
        [...document.querySelectorAll('#root *')]
          .filter((element) => !element.parentElement?.closest('svg'))
          .filter((element) => getComputedStyle(element).visibility !== 'hidden')
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.width > 0 && box.right > window.innerWidth + 1;
          })
          .map((element) => `${element.tagName} ${element.className}`),
      );
      expect(past).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});
