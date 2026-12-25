import { expect, test, type Page } from '@playwright/test';

import {
  buildIcs,
  countdown,
  eventsOn,
  foldIcsLine,
  groupByMonth,
  monthGrid,
  rangeLabel,
  type CalendarEvent,
} from '../src/lib/calendar';
import { allTracks, defaultFollowing, eventsFor, withLevel } from '../src/lib/tracks';

// A Agenda: primeiro a lógica pura (src/lib/calendar.ts), sem navegador; depois a tela, com
// as datas reais do banco (Calendário Escolar 2027 da USP). O relógio da página fica parado
// em 20/12/2026 para os testes não dependerem do dia em que rodam.

const fixedNow = new Date('2026-12-20T12:00:00-03:00');

function event(partial: Partial<CalendarEvent>): CalendarEvent {
  return {
    id: 1,
    track: 'Aulas, feriados e recessos',
    title: 'Evento',
    startsOn: '2027-03-01',
    endsOn: '2027-03-01',
    important: false,
    note: null,
    sourceName: 'Fonte',
    sourceUrl: null,
    ...partial,
  };
}

const encoder = new TextEncoder();

// O que todo .ics válido precisa ter: quebras CRLF, linhas de até 75 bytes, abertura e fim.
function expectValidIcs(ics: string) {
  expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
  expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  for (const line of ics.split('\r\n')) {
    expect(encoder.encode(line).length, line).toBeLessThanOrEqual(75);
  }
  const begins = ics.match(/^BEGIN:VEVENT$/gm)?.length ?? 0;
  expect(ics.match(/^END:VEVENT$/gm)?.length ?? 0).toBe(begins);
  return begins;
}

test.describe('agenda: lógica', () => {
  test('grade do mês: semanas de domingo a sábado, completando com os meses vizinhos', () => {
    const february = monthGrid('2027-02');
    expect(february[0][0]).toBe('2027-01-31');
    expect(february.at(-1)?.at(-1)).toBe('2027-03-06');
    expect(february.every((week) => week.length === 7)).toBe(true);
    // Agosto de 2027 começa num domingo e ocupa 5 semanas.
    expect(monthGrid('2027-08')[0][0]).toBe('2027-08-01');
    expect(monthGrid('2027-08')).toHaveLength(5);
  });

  test('rótulos de período em português', () => {
    expect(rangeLabel(event({ startsOn: '2027-03-01', endsOn: '2027-03-01' }))).toBe(
      '1º de março (segunda)',
    );
    expect(rangeLabel(event({ startsOn: '2027-03-22', endsOn: '2027-03-27' }))).toBe(
      '22 a 27 de março',
    );
    expect(rangeLabel(event({ startsOn: '2027-11-29', endsOn: '2027-12-06' }))).toBe(
      '29 de novembro a 6 de dezembro',
    );
    expect(rangeLabel(event({ startsOn: '2027-12-28', endsOn: '2028-01-02' }))).toBe(
      '28 de dezembro de 2027 a 2 de janeiro de 2028',
    );
  });

  test('evento de vários dias aparece em cada dia; o que já começou entra no mês de hoje', () => {
    const week = event({ id: 2, startsOn: '2026-12-14', endsOn: '2027-01-05' });
    const later = event({ id: 3, startsOn: '2027-02-10', endsOn: '2027-02-10' });
    const past = event({ id: 4, startsOn: '2026-11-01', endsOn: '2026-11-02' });
    expect(eventsOn([week, later], '2027-01-01')).toEqual([week]);
    expect(eventsOn([week, later], '2027-01-06')).toEqual([]);
    expect(groupByMonth([later, past, week], '2026-12-20')).toEqual([
      { month: '2026-12', events: [week] },
      { month: '2027-02', events: [later] },
    ]);
  });

  test('.ics: dia inteiro, fim exclusivo, texto escapado e alarme só nos importantes', () => {
    const ics = buildIcs(
      [
        event({
          id: 7,
          title: 'Matrícula; 1ª interação, Júpiter',
          startsOn: '2027-06-21',
          endsOn: '2027-06-28',
          important: true,
          note: 'Linha 1\nLinha 2',
          sourceUrl: 'https://prg.usp.br/x.pdf',
        }),
        event({ id: 8 }),
      ],
      new Date('2026-12-20T15:04:05.678Z'),
    );
    expect(expectValidIcs(ics)).toBe(2);
    expect(ics).toContain('UID:agenda-7@gremio-politecnico\r\n');
    expect(ics).toContain('DTSTAMP:20261220T150405Z\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270621\r\nDTEND;VALUE=DATE:20270629\r\n');
    expect(ics).toContain('SUMMARY:Matrícula\\; 1ª interação\\, Júpiter\r\n');
    expect(ics).toContain('Linha 1\\nLinha 2');
    expect(ics).toContain('URL:https://prg.usp.br/x.pdf\r\n');
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(1);
    expect(ics).toContain('TRIGGER:-PT15H');
  });

  test('.ics: linha longa com acentos é dobrada sem partir caractere', () => {
    const line = `SUMMARY:${'Ação é já '.repeat(20)}`;
    const folded = foldIcsLine(line);
    const parts = folded.split('\r\n');
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) expect(encoder.encode(part).length).toBeLessThanOrEqual(75);
    expect(parts.slice(1).every((part) => part.startsWith(' '))).toBe(true);
    expect(parts.map((part, index) => (index ? part.slice(1) : part)).join('')).toBe(line);
  });
});

async function openAgenda(page: Page) {
  await page.clock.setFixedTime(fixedNow);
  await page.goto('agenda');
  await expect(page.getByRole('heading', { level: 1, name: 'Agenda' })).toBeVisible();
}

// A página abre no mês; a lista fica na outra aba.
async function openList(page: Page) {
  await openAgenda(page);
  await page.getByRole('tab', { name: 'Lista' }).click();
}

test.describe('agenda: tela', () => {
  test('lista por mês, a partir de hoje, com as datas do banco', async ({ page }) => {
    await openList(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeVisible();
    // A próxima data também aparece na contagem do alto da página.
    const list = page.getByRole('region', { name: 'Lista de datas' });
    await expect(list.getByText('2ª e última interação de matrícula (1º semestre)')).toBeVisible();
    await expect(list.getByText('11 a 18 de janeiro')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Dezembro de 2027' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Fonte: Calendário Escolar 2027/ }),
    ).toHaveAttribute('href', 'https://prg.usp.br/wp-content/uploads/Calendario-Escolar-2027.pdf');
    await expect(page.getByText('Não foi possível carregar a agenda')).toHaveCount(0);
  });

  test('escolher o que acompanhar: busca, muda o nível e guarda no aparelho', async ({ page }) => {
    await openList(page);
    const list = page.getByRole('region', { name: 'Lista de datas' });
    await expect(page.getByText(/^Você acompanha 2 trilhas, 1 como importante/)).toBeVisible();
    await expect(list.getByText('Pré-matrícula virtual: 1ª chamada')).toHaveCount(0);

    await page.getByRole('button', { name: 'Escolher o que acompanhar' }).click();
    const dialog = page.getByRole('dialog', { name: 'O que acompanhar' });
    await dialog
      .getByRole('radiogroup', { name: 'Ingressantes pela Fuvest' })
      .getByRole('radio', { name: 'Discreto' })
      .click();
    // Uma trilha sem datas já pode ser marcada.
    await dialog.getByRole('textbox', { name: 'Procurar' }).fill('naval');
    await expect(
      dialog.getByText('Centro Acadêmico de Engenharia Naval. Sem datas ainda'),
    ).toBeVisible();
    await expect(dialog.getByRole('radiogroup')).toHaveCount(2);
    await dialog
      .getByRole('radiogroup', { name: 'CEN' })
      .getByRole('radio', { name: 'Importante' })
      .click();
    await dialog.getByRole('button', { name: 'Pronto' }).click();
    await expect(dialog).toHaveCount(0);

    await expect(page.getByText('Você acompanha 4 trilhas, 2 como importante.')).toBeVisible();
    await expect(list.getByText('Pré-matrícula virtual: 1ª chamada')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Você acompanha 4 trilhas, 2 como importante.')).toBeVisible();
  });

  test('todos os tipos de trilha estão na escolha, com os grupos do banco', async ({ page }) => {
    await openAgenda(page);
    await page.getByRole('button', { name: 'Escolher o que acompanhar' }).click();
    const dialog = page.getByRole('dialog', { name: 'O que acompanhar' });
    for (const [name, track] of [
      ['Provas', 'Provas: Mecatrônica'],
      ['Centros acadêmicos', 'CMR'],
      ['Atlética', 'Remo'],
      ['Grupos de extensão', 'Poli Júnior'],
      ['Palestras', 'Aulas Magnas'],
    ]) {
      await dialog.getByRole('button', { name: new RegExp(`^${name}`) }).click();
      await expect(dialog.getByRole('radiogroup', { name: track, exact: true })).toBeVisible();
    }
  });

  test('"Ver tudo" mostra também o que não se acompanha', async ({ page }) => {
    await openList(page);
    const list = page.getByRole('region', { name: 'Lista de datas' });
    await page.getByRole('checkbox', { name: 'Ver tudo' }).click();
    await expect(list.getByText('Pré-matrícula virtual: 1ª chamada')).toBeVisible();
    await page.getByRole('checkbox', { name: 'Ver tudo' }).click();
    await expect(list.getByText('Pré-matrícula virtual: 1ª chamada')).toHaveCount(0);
  });

  test('grade do mês: troca de mês, escolhe um dia e pula para a próxima data', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await openAgenda(page);
    await expect(page.getByRole('tab', { name: 'Mês' })).toHaveAttribute('aria-selected', 'true');
    // Sem datas em dezembro de 2026: o mês abre na primeira de 2027. "Hoje" volta para dezembro, e o
    // atalho leva de novo à data.
    await expect(page.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeVisible();
    await page.getByRole('button', { name: 'Hoje' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeVisible();
    await expect(page.getByText('Nenhuma data neste dia.')).toBeVisible();
    await page.getByRole('button', { name: /^Próxima data: 2ª e última interação/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 3, name: 'Segunda, 11 de janeiro de 2027' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Próximo mês' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Fevereiro de 2027' })).toBeVisible();
    const day = page.getByRole('button', { name: /^terça, 2 de fevereiro de 2027: 1 data$/ });
    await day.click();
    await expect(day).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Exclusão de disciplinas no Júpiter (1º semestre)')).toBeVisible();

    await page.screenshot({ path: 'screenshots/web/agenda-mes-375.png', fullPage: true });
    const pastEdge = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll('#root *')).filter(
          (element) => element.getBoundingClientRect().right > window.innerWidth + 1,
        ).length,
    );
    expect(pastEdge).toBe(0);

    await page.getByRole('button', { name: 'Hoje' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Dezembro de 2026' })).toBeVisible();
  });

  test('grade do mês em 1440 px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAgenda(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Janeiro de 2027' })).toBeVisible();
    await page.screenshot({ path: 'screenshots/web/agenda-mes-1440.png', fullPage: true });
  });

  test('.ics: baixa as próximas datas do que se acompanha, num arquivo válido', async ({
    page,
  }) => {
    await openList(page);
    await expect(page.getByText('Início das aulas do 1º semestre')).toBeVisible();

    const { filename, ics } = await downloadIcs(page);
    expect(filename).toBe('agenda-poli.ics');
    // Das 37 datas de 2027, 28 são das duas trilhas que já vêm marcadas: 18 de aulas, importantes, e
    // 10 de matrícula, discretas.
    expect(expectValidIcs(ics)).toBe(28);
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(18);
    expect(ics).toContain('SUMMARY:Início das aulas do 1º semestre\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270111\r\nDTEND;VALUE=DATE:20270119\r\n');
    await expect(page.getByText('28 datas foram para o arquivo agenda-poli.ics')).toBeVisible();

    await page.getByRole('checkbox', { name: 'Ver tudo' }).click();
    expect(expectValidIcs((await downloadIcs(page)).ics)).toBe(37);
  });

  test('sem internet, mostra a cópia guardada; sem cópia, avisa', async ({ page, context }) => {
    await openList(page);
    await expect(page.getByText('Início das aulas do 1º semestre')).toBeVisible();

    await context.route('**/rest/v1/**', (route) => route.abort());
    await page.reload();
    await page.getByRole('tab', { name: 'Lista' }).click();
    await expect(page.getByText('Início das aulas do 1º semestre')).toBeVisible();
    await expect(page.getByText('Sem conexão: mostrando a agenda salva')).toBeVisible({
      timeout: 15_000,
    });

    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByText('Não foi possível carregar a agenda')).toBeVisible({
      timeout: 15_000,
    });
  });
});

// Baixa o .ics pelo botão. O texto é lido do Blob que a página gerou: o arquivo baixado só
// seria lido com as APIs do Node, que o projeto não tipa.
async function downloadIcs(page: Page) {
  await page.evaluate(() => {
    const original = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      (window as unknown as { lastBlob: Blob }).lastBlob = blob as Blob;
      return original(blob);
    };
  });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Baixar para o calendário (.ics)' }).click(),
  ]);
  const ics = await page.evaluate(() => (window as unknown as { lastBlob: Blob }).lastBlob.text());
  return { filename: download.suggestedFilename(), ics };
}

test.describe('agenda: trilhas', () => {
  test('a escolha da pessoa decide o que aparece e o que tem alarme', () => {
    const events = [
      event({ id: 1, important: false }),
      event({ id: 2, track: 'Matrícula e prazos no Júpiter', important: true }),
      event({ id: 3, track: 'CEC' }),
    ];
    const shown = (following = defaultFollowing) =>
      eventsFor(events, following).map(({ id, important }) => [id, important]);
    expect(shown()).toEqual([
      [1, true],
      [2, false],
    ]);
    expect(shown(withLevel(defaultFollowing, 'CEC', 'important'))).toHaveLength(3);
    expect(shown(withLevel(defaultFollowing, 'Aulas, feriados e recessos', null))).toEqual([
      [2, false],
    ]);
    expect(shown({ ...defaultFollowing, showAll: true })).toHaveLength(3);
  });

  test('nenhum nome repetido, e uma trilha desconhecida do banco não some', () => {
    const tracks = allTracks([{ slug: 'x', name: 'Grupo X' }], [{ track: 'Trilha nova' }]);
    const ids = tracks.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('Grupo X');
    expect(ids).toContain('Trilha nova');
  });
});

test.describe('agenda: contagem', () => {
  const event = { startsOn: '2027-03-10', endsOn: '2027-03-12' };

  test('quanto falta, em palavras', () => {
    expect(countdown(event, '2027-02-28')).toBe('Faltam 10 dias');
    expect(countdown(event, '2027-03-09')).toBe('Falta 1 dia');
    expect(countdown(event, '2027-03-10')).toBe('É hoje');
    expect(countdown(event, '2027-03-12')).toBe('Já começou');
    expect(countdown(event, '2027-03-13')).toBe('Já passou');
  });
});

test('agenda: no celular, tocar num dia do ano troca a data em destaque', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await openAgenda(page);
  await expect(page.getByText('Faltam 36 dias')).toBeVisible();
  // O calendário de julho: o toque escolhe a data mais próxima dele.
  const july = page.getByText('Julho', { exact: true }).locator('xpath=following-sibling::*');
  await july.scrollIntoViewIfNeeded();
  await july.click();
  await expect(page.getByText('Faltam 36 dias')).toHaveCount(0);
  await expect(page.getByText(/^Faltam (19|2\d)\d dias$/)).toHaveCount(1);
});
