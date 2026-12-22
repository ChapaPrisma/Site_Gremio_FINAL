import { expect, test, type Page } from '@playwright/test';

import { boxAround, campusMap, clampView, fitView, project, zoomAt } from '../src/lib/campus-map';

// Circulares e mapa do campus: primeiro as contas do mapa (src/lib/campus-map.ts), sem
// navegador; depois a tela, com as linhas reais do banco. A posição ao vivo é simulada: a
// função de verdade responde { ok: false } enquanto o segredo SPTRANS_TOKEN não existir.

const functionUrl = '**/functions/v1/bus-positions';

function mockPositions(page: Page, body: unknown) {
  return page.route(functionUrl, (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(body),
    }),
  );
}

test.describe('mapa: contas', () => {
  test('o Biênio é a origem e o Metrô Butantã fica a sudeste', () => {
    const bienio = project([-23.5566899, -46.7326809]);
    expect(Math.abs(bienio.x)).toBeLessThan(0.01);
    expect(Math.abs(bienio.y)).toBeLessThan(0.01);
    const metro = project([-23.57171, -46.70931]);
    expect(metro.x).toBeGreaterThan(2000);
    expect(metro.y).toBeGreaterThan(1500);
  });

  test('enquadrar, aproximar e não sair do mapa', () => {
    const box = boxAround([[-23.5566899, -46.7326809]], 100);
    const view = fitView(box, 400, 300);
    expect(view.cx).toBeCloseTo(0, 0);
    // A caixa tem 200 m de altura; em 300 px, 1,5 px por metro.
    expect(view.scale).toBeCloseTo(1.5, 1);
    // Aproximar em volta do centro não move o centro.
    const closer = zoomAt(view, 2, 200, 150, 400, 300);
    expect(closer.scale).toBeCloseTo(3, 1);
    expect(closer.cx).toBeCloseTo(view.cx, 5);
    // Afastar demais para no mapa inteiro, e o centro volta para dentro dele.
    const far = clampView({ cx: 99_999, cy: 0, scale: 0.0001 }, 400, 300);
    expect(far.scale).toBeGreaterThan(0.0001);
    expect(far.cx).toBeLessThan(99_999);
  });
});

test.describe('circulares: tela', () => {
  test('lista, mapa, troca de linha e atribuição do OpenStreetMap', async ({ page }) => {
    await mockPositions(page, { ok: false, motivo: 'sem-chave' });
    await page.goto('guide/buses');
    await expect(page.getByRole('heading', { level: 1, name: 'Circulares' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /^8084-10/ })).toBeVisible();
    await expect(page.getByText('Passa na Poli')).toBeVisible();
    await expect(page.getByRole('link', { name: 'colaboradores do OpenStreetMap' })).toBeVisible();
    await expect(page.getByRole('img', { name: /linha 8084-10/ })).toBeVisible();

    await page.getByRole('radio', { name: '8083-10' }).click();
    await expect(page.getByRole('heading', { level: 2, name: /^8083-10/ })).toBeVisible();
    await expect(page.getByRole('radio', { name: '8083-10' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    // A 8083 não para na porta de nenhum prédio da Poli.
    await expect(page.getByText('Passa na Poli')).toHaveCount(0);
  });

  test('sem o segredo da SPTrans, avisa numa frase e o resto continua', async ({ page }) => {
    await mockPositions(page, { ok: false, motivo: 'sem-chave' });
    await page.goto('guide/buses');
    await expect(
      page.getByText('A posição ao vivo dos ônibus não está funcionando agora.'),
    ).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /^8084-10/ })).toBeVisible();
  });

  test('com posição ao vivo, o ônibus aparece no mapa e na contagem', async ({ page }) => {
    await mockPositions(page, {
      ok: true,
      fetchedAt: new Date().toISOString(),
      lines: {
        '8084-10': [
          {
            lat: -23.5578,
            lon: -46.7323,
            accessible: true,
            reportedAt: new Date().toISOString(),
            direction: 1,
          },
          // Posição velha (10 min): não entra.
          {
            lat: -23.56,
            lon: -46.72,
            accessible: false,
            reportedAt: new Date(Date.now() - 10 * 60_000).toISOString(),
            direction: 1,
          },
        ],
      },
    });
    await page.goto('guide/buses');
    await expect(page.getByText(/Ao vivo, às \d\d:\d\d: 1 ônibus da linha 8084-10/)).toBeVisible();
    await expect(page.getByLabel(/Ônibus da linha 8084-10, posição agora, acessível/)).toHaveCount(
      1,
    );
  });

  test('posição ao vivo só é pedida com a tela aberta', async ({ page }) => {
    let calls = 0;
    await page.route(functionUrl, (route) => {
      calls++;
      return route.fulfill({ contentType: 'application/json', body: '{"ok":false,"motivo":"x"}' });
    });
    await page.goto('guide/buses');
    await expect.poll(() => calls).toBe(1);
    await page.goto('agenda');
    await expect(page.getByRole('heading', { level: 1, name: 'Agenda' })).toBeVisible();
    const after = calls;
    await page.waitForTimeout(1500);
    expect(calls).toBe(after);
  });

  test('os botões de zoom mudam o enquadramento', async ({ page }) => {
    await mockPositions(page, { ok: false, motivo: 'sem-chave' });
    await page.goto('guide/buses');
    const svg = page.getByRole('img', { name: /linha 8084-10/ }).locator('svg');
    await expect(svg).toBeVisible();
    const before = await svg.getAttribute('viewBox');
    await page.getByRole('button', { name: 'Aproximar' }).click();
    await expect(svg).not.toHaveAttribute('viewBox', before ?? '');
  });

  test('o enquadramento inicial não mostra faixa vazia além do desenho', async ({ page }) => {
    await mockPositions(page, { ok: false, motivo: 'sem-chave' });
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('guide/buses');
      const svg = page.getByRole('img', { name: /linha 8084-10/ }).locator('svg');
      await expect(svg).toBeVisible();
      const [x, y, w, h] = (await svg.getAttribute('viewBox'))!.split(' ').map(Number);
      const { minX, minY, maxX, maxY } = campusMap.bounds;
      if (w <= maxX - minX) {
        expect(x).toBeGreaterThanOrEqual(minX - 1);
        expect(x + w).toBeLessThanOrEqual(maxX + 1);
      }
      if (h <= maxY - minY) {
        expect(y).toBeGreaterThanOrEqual(minY - 1);
        expect(y + h).toBeLessThanOrEqual(maxY + 1);
      }
    }
  });

  test('um clique parado chega ao ponto, e arrastar com o mouse move o mapa', async ({ page }) => {
    await mockPositions(page, { ok: false, motivo: 'sem-chave' });
    await page.goto('guide/buses');
    const map = page.getByRole('img', { name: /linha 8084-10/ });
    const svg = map.locator('svg');
    await expect(svg).toBeVisible();
    // Antes de mexer no mapa, enquanto o Metrô está dentro da moldura.
    await page.getByLabel('Metrô Butantã', { exact: true }).click();
    await expect(page.getByText('Toque numa parada ou num ônibus para ver o nome.')).toHaveCount(0);

    await page.getByRole('button', { name: 'Aproximar' }).click();
    const before = await svg.getAttribute('viewBox');
    const box = (await map.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 80, box.y + box.height / 2 - 40, { steps: 5 });
    await page.mouse.up();
    await expect(svg).not.toHaveAttribute('viewBox', before ?? '');
  });

  test('sem internet: o mapa continua e as linhas vêm da cópia do aparelho', async ({
    page,
    context,
  }) => {
    await mockPositions(page, { ok: false, motivo: 'sem-chave' });
    await page.goto('guide/buses');
    await expect(page.getByRole('heading', { level: 2, name: /^8084-10/ })).toBeVisible();

    await context.route('**/rest/v1/**', (route) => route.abort());
    await context.route(functionUrl, (route) => route.abort());
    await page.reload();
    await expect(page.getByRole('heading', { level: 2, name: /^8084-10/ })).toBeVisible();
    await expect(page.getByText('Sem conexão: mostrando as linhas salvas')).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText('A posição ao vivo dos ônibus não está funcionando agora.'),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'colaboradores do OpenStreetMap' })).toBeVisible();
  });
});
