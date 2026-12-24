import { expect, test } from '@playwright/test';

import { classTile } from '../src/art/class-tiles';
import { courses, firstYear, parseYear } from '../src/lib/class-tiles';
import { frequencyHolds } from '../src/lib/bus-frequency';
import { searchEntries } from '../src/lib/search';
import { mockTable } from './mocks';

test.describe.configure({ mode: 'parallel' });

// As áreas do site por público: Início, Atlética, Parcerias, Ex-alunos, Loja, Busca e os endereços
// que mudaram de lugar. Jogos e vagas são simulados com valores de teste evidentes.

test('início: cada porta leva à área do seu público', async ({ page }) => {
  for (const [name, path] of [
    ['Área do aluno', '/guide'],
    ['Manual do bixo', '/guide/first-steps'],
    ['Ex-alunos', '/union/alumni'],
    ['Parcerias', '/union/partners'],
  ]) {
    await page.goto('');
    await page.getByRole('main').getByRole('link', { name }).first().click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});

test('início: o letreiro pausa e continua', async ({ page }) => {
  await page.goto('');
  const sign = page.getByRole('region', { name: 'Agora na Poli' });
  await expect(sign.getByRole('listitem').first()).toBeVisible();
  const state = () =>
    sign
      .getByRole('list')
      .evaluate((row) => getComputedStyle(row.parentElement!).animationPlayState);
  expect(await state()).toBe('running');
  await sign.getByRole('button', { name: 'Pausar o letreiro' }).click();
  await page.mouse.move(0, 0);
  expect(await state()).toBe('paused');
  await expect(sign.getByRole('button', { name: 'Continuar o letreiro' })).toBeVisible();
});

test('rolagem do Início: as peças chegam ao lugar, o número conta até o fim e nada fica em 3D', async ({
  page,
}) => {
  await page.goto('');
  const value = page.locator('.deed-value').first();
  const final = await value.textContent();
  const picket = page.locator('.picket').first();
  const shift = () => picket.evaluate((element) => getComputedStyle(element).translate);
  expect(await shift()).not.toBe('0px');
  await page.locator('.pickets').evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await expect.poll(shift).toMatch(/^(none|0px)/);
  await value.scrollIntoViewIfNeeded();
  await expect(value).toHaveText(final!);
  // Peça parada em 3D ganha uma camada só dela na placa de vídeo, e a rolagem engasga.
  const flat = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#root .screen *')).every(
      (element) => getComputedStyle(element).transformStyle === 'flat',
    ),
  );
  expect(flat).toBe(true);
});

test('com menos movimento pedido no aparelho, nada se mexe e nada some', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await expect(page.getByRole('heading', { name: 'O que o Grêmio já faz' })).toBeVisible();
  await page.waitForTimeout(500);
  const running = await page.evaluate(
    () => document.getAnimations().filter((item) => item.playState === 'running').length,
  );
  expect(running).toBe(0);
  const hidden = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#root main h2, #root main h3'))
      .filter((heading) => Number(getComputedStyle(heading).opacity) < 1)
      .map((heading) => heading.textContent),
  );
  expect(hidden).toEqual([]);
});

test.describe('Atlética', () => {
  const match = {
    id: 1,
    sport: 'Esporte de teste',
    competition: 'Campeonato de teste',
    opponent: 'Adversário',
    starts_at: '2027-03-06T15:00:00-03:00',
    venue: 'Quadra de teste',
    poli_score: null,
    opponent_score: null,
    stream_url: 'https://example.com/jogo',
  };

  test('sem jogos, o placar fica vazio e diz por quê', async ({ page }) => {
    await mockTable(page, 'matches', []);
    await page.goto('guide/sports');
    await expect(page.getByRole('img', { name: 'Placar vazio' })).toBeVisible();
    await expect(page.getByText('Nenhum jogo publicado ainda.')).toBeVisible();
  });

  test('o próximo jogo no placar e os resultados embaixo', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00-03:00'));
    await mockTable(page, 'matches', [
      { ...match, id: 2, starts_at: '2027-02-20T15:00:00-03:00', poli_score: 3, opponent_score: 1 },
      match,
    ]);
    await page.goto('guide/sports');
    await expect(
      page.getByRole('img', { name: /^Poli contra Adversário|Poli\s+contra/ }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /^Assistir/ }).first()).toHaveAttribute(
      'href',
      'https://example.com/jogo',
    );
    await expect(page.getByRole('heading', { level: 2, name: 'Resultados' })).toBeVisible();
    await expect(page.getByText('Poli 3 x 1 Adversário')).toBeVisible();
  });
});

test('parede de grupos: o azulejo diz o nome e leva ao grupo na lista', async ({ page }) => {
  await mockTable(page, 'extension_groups', [
    ...Array.from({ length: 30 }, (_, index) => ({
      slug: `grupo-${index + 10}`,
      name: `Grupo de teste ${index + 10}`,
      area: 'Área de teste',
      summary: 'Resumo de teste.',
      site_url: null,
      instagram_url: null,
      youtube_url: null,
    })),
  ]);
  await page.goto('union/partners');
  const tile = page.locator('.partner-tile').nth(20);
  await tile.hover();
  await expect(page.getByText('Grupo de teste 30')).toBeVisible();
  await tile.click();
  await expect(page).toHaveURL(/extension-groups\?group=grupo-30$/);
  await expect(page.getByText('Grupo de teste 30', { exact: true }).last()).toBeInViewport();
  // O lugar vago é um link de verdade.
  await page.goto('union/partners');
  await expect(page.getByRole('link', { name: 'O seu lugar' })).toHaveAttribute(
    'href',
    /\/union\/contato$/,
  );
});

test('na tela de toque, as cenas se mexem ao chegar ao meio da tela', async ({ browser }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 812 },
      hasTouch: true,
      isMobile: true,
      reducedMotion,
    });
    const page = await context.newPage();
    // Meio-dia: de noite, os cômodos ficam quietos.
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00-03:00'));
    await page.goto('guide');
    const room = page.locator('.room-workshop .live');
    await room.evaluate((item) => item.scrollIntoView({ block: 'center' }));
    if (reducedMotion === 'reduce') {
      await page.waitForTimeout(1500);
      await expect(page.locator('.live-now')).toHaveCount(0);
    } else {
      await expect(room).toHaveClass(/live-now/);
      expect(
        await room
          .locator('.launch')
          .evaluate((rocket) =>
            rocket.getAnimations().map((item) => (item as CSSAnimation).animationName),
          ),
      ).toEqual(['launch']);
    }
    await context.close();
  }
});

test('letreiro: o intervalo do circular só vale dentro do horário dele', () => {
  const text = 'A cada 8 a 12 min, das 7h às 20h';
  expect(frequencyHolds(text, 7 * 60)).toBe(true);
  expect(frequencyHolds(text, 20 * 60)).toBe(false);
  expect(frequencyHolds('De hora em hora', 23 * 60)).toBe(true);
});

test('o prédio à noite: luz apagada, e só quem fica até tarde aceso', async ({ page }) => {
  await page.goto('guide');
  const slider = page.getByLabel('Hora do dia no prédio');
  await slider.focus();
  await page.keyboard.press('End');
  await expect(page.locator('.room-library')).toHaveClass(/room-dark/);
  await expect(page.locator('.room-workshop')).not.toHaveClass(/room-dark/);
  await expect(page.locator('.room-classroom .person').first()).toBeHidden();
  await page.getByRole('button', { name: 'Voltar para agora' }).click();
});

test('parcerias: só as vagas com inscrição aberta', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T12:00:00-03:00'));
  const vacancy = {
    id: 1,
    company: 'Empresa de teste',
    title: 'Vaga aberta',
    description: null,
    courses: [],
    place: null,
    apply_url: 'https://example.com/vaga',
    closes_on: '2027-03-01',
  };
  await mockTable(page, 'internships', [
    vacancy,
    { ...vacancy, id: 2, title: 'Vaga encerrada', closes_on: '2027-02-28' },
  ]);
  await page.goto('union/partners');
  await expect(
    page.getByRole('heading', { level: 3, name: 'Vaga aberta, Empresa de teste' }),
  ).toBeVisible();
  await expect(page.getByText('Vaga encerrada')).toHaveCount(0);
});

test.describe('azulejo de turma', () => {
  test('cada curso e ano tem um desenho só dele', () => {
    const years = Array.from({ length: 2031 - firstYear + 1 }, (_, index) => firstYear + index);
    const tiles = courses.flatMap((_, course) => years.map((year) => classTile(course, year)));
    expect(new Set(tiles).size).toBe(tiles.length);
  });

  test('só anos de verdade', () => {
    expect(parseYear('1902')).toBeNull();
    expect(parseYear('1903')).toBe(1903);
    expect(parseYear('20a7')).toBeNull();
    expect(parseYear('9999')).toBeNull();
  });

  test('escolher curso e ano troca o azulejo, e dá para baixar', async ({ page }) => {
    await page.goto('union/alumni');
    await page.getByRole('radio', { name: 'Naval' }).click();
    await page.getByLabel('Ano de formatura').fill('1985');
    await expect(page.getByRole('img', { name: 'Azulejo da turma de Naval 1985' })).toBeVisible();
    await page.getByRole('button', { name: 'Um ano depois' }).click();
    await expect(page.getByRole('img', { name: 'Azulejo da turma de Naval 1986' })).toBeVisible();
    await expect(
      page.getByText('o CEN. Nos cantos, o final 6; nos lados, a década de 1980.'),
    ).toBeVisible();
    await page.getByRole('radio', { name: 'Todas as engenharias' }).click();
    await page.getByRole('button', { name: 'Química 1986' }).click();
    await expect(page.getByRole('img', { name: 'Azulejo da turma de Química 1986' })).toBeVisible();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Baixar o azulejo' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.png$/);
  });
});

test('loja: a camiseta muda com a cor e a estampa', async ({ page }) => {
  await page.goto('union/shop');
  await page.getByRole('radio', { name: 'Verde' }).click();
  await page.getByRole('radio', { name: '1903' }).click();
  await expect(page.getByRole('img', { name: /cor verde, estampa 1903/ })).toBeVisible();
  // Sem azulejo na estampa, não há o que trocar.
  await expect(page.getByRole('button', { name: 'Trocar os azulejos' })).toHaveCount(0);
});

test('busca: uma letra errada ainda acha, e a palavra certa vem sozinha', () => {
  const entries = [
    { key: 'a', href: '/menu', title: 'Cardápio', description: '', keywords: 'bandejão' },
    { key: 'b', href: '/agenda', title: 'Agenda', description: 'Provas e matrícula' },
  ] as const;
  const find = (query: string) => searchEntries([...entries], query).map((item) => item.key);
  for (const query of ['bandejao', 'bandeijão', 'badejao', 'bandejaõ', 'cradapio'])
    expect(find(query)).toEqual(['a']);
  expect(find('matricla')).toEqual(['b']);
  // Palavra curta não vale por aproximação, e palavra diferente não vira parecida.
  expect(find('pro')).toEqual(['b']);
  expect(find('xyz')).toEqual([]);
  expect(find('estagio')).toEqual([]);
});

test('busca: acha pelo nome que o aluno usa, sem ligar para acento', async ({ page }) => {
  await page.goto('guide/search');
  const field = page.getByLabel('O que você procura?');
  const results = page.getByRole('status');
  for (const [text, title] of [
    ['bandejao', 'Cardápio'],
    ['sala livre', 'Salas e grade'],
    ['estagio', 'Parcerias'],
  ]) {
    await field.fill(text);
    await expect(results).toContainText(/resultado/);
    await expect(page.getByRole('main').getByRole('link', { name: title }).first()).toBeVisible();
  }
  await field.fill('xqzwv');
  await expect(results).toContainText('Nada encontrado');
});

test('os endereços antigos levam às páginas novas', async ({ page }) => {
  for (const [from, to] of [
    ['guide/gremio', '/union'],
    ['guide/parcerias', '/union/partners'],
    ['guide/contato', '/union/contato'],
    ['guide/jornal', '/union/jornal'],
    ['guide/ingressante', '/guide/first-steps'],
  ]) {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});
