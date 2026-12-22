import { expect, test, type Page } from '@playwright/test';

import { parseSections } from '../supabase/functions/sync-class-sections/parse';
import {
  availablePeriods,
  clashes,
  combine,
  fitsStudent,
  groupBySchedule,
  incompatiblePairs,
  optionsOf,
  periodOf,
  requiredEc3,
  reservedForCourse,
  scores,
  type BuilderSection,
  type BuilderSubject,
  type Slot,
} from '../src/lib/schedule-builder';
import {
  buildSubjects,
  buildTimetableIcs,
  decodeTimetable,
  encodeTimetable,
  roomsByBuilding,
  roomStatus,
  searchSubjects,
  statusLabel,
  timetableBlocks,
  type Occupation,
  type Room,
  type SectionRow,
} from '../src/lib/timetable';

// Salas e grade: primeiro a lógica pura (montador, salas livres, Minha grade, leitura do
// JupiterWeb), sem navegador; depois a tela, com dados de exemplo no lugar do banco, para os testes
// não dependerem do que o USPolis registra a cada hora. Disciplinas, turmas e salas daqui são
// inventadas.

// ---------- Montador: os casos de ferramentas/testar-montador.mjs do site antigo ----------

const section = (
  code: string,
  schedule: Slot[],
  theoryCode: string | null = null,
): BuilderSection => ({
  subjectCode: 'X',
  code,
  theoryCode,
  schedule,
});

test.describe('montador: regras', () => {
  const theory = section('1', [[0, 480, 580]]);
  const practice1 = section('9', [[1, 480, 580]], '1');
  const practice2 = section('8', [[2, 480, 580]], '1');
  const alone = section('5', [[3, 480, 580]]);
  const all = [theory, practice1, practice2, alone];

  test('teórica com duas práticas vira duas opções', () => {
    expect(optionsOf(all).map((option) => option.keys.join('+'))).toEqual([
      'X|1+X|9',
      'X|1+X|8',
      'X|5',
    ]);
  });

  test('prática sem a sua teórica (filtrada) não vale sozinha', () => {
    const options = optionsOf([practice1, practice2, alone], all);
    expect(
      options.every((option) => !option.keys.includes('X|9') && !option.keys.includes('X|8')),
    ).toBe(true);
  });

  test('teórica cujas práticas foram filtradas não vale sozinha', () => {
    const options = optionsOf([theory, alone], all);
    expect(options.map((option) => option.keys)).toEqual([['X|5']]);
  });

  test('prática cuja teórica não é oferecida vale sozinha', () => {
    expect(optionsOf([section('7', [[4, 480, 580]], '3')])).toHaveLength(1);
  });

  test('turmas no mesmo horário viram uma opção com alternativas', () => {
    const groups = groupBySchedule(
      optionsOf([
        section('1', [[0, 480, 580]]),
        section('2', [[0, 480, 580]]),
        section('3', [[1, 480, 580]]),
      ]),
    );
    expect(groups).toHaveLength(2);
    expect(groups[0].alternatives).toHaveLength(2);
  });

  test('aula que termina quando a outra começa não é choque', () => {
    expect(clashes([[0, 480, 580]], [[0, 580, 680]])).toBe(false);
    expect(clashes([[0, 480, 581]], [[0, 580, 680]])).toBe(true);
  });

  test('janelas e dias', () => {
    const value = scores([
      [0, 480, 580],
      [0, 700, 800],
      [2, 600, 700],
    ]);
    expect(value.gaps).toBe(120);
    expect(value.days).toBe(2);
  });

  test('grupos de vagas: curso e currículo', () => {
    const civilEc3 = ['Obrigatória: EP - Engenharia Civil - EC-3'];
    const civilDcn = ['Obrigatória: EP - Engenharia Civil (EC-DCN)'];
    const unitEc3 = ['Obrigatória: EP - para toda a Unidade - só EC-3'];
    // Vaga EC-3 só para veterano; EC-DCN só para quem entrou depois.
    expect(fitsStudent(civilEc3, { course: 'civil', curriculum: 'ec3' })).toBe(true);
    expect(fitsStudent(civilEc3, { course: 'civil', curriculum: 'dcn' })).toBe(false);
    expect(fitsStudent(civilDcn, { course: 'civil', curriculum: 'dcn' })).toBe(true);
    expect(fitsStudent(civilDcn, { course: 'civil', curriculum: 'ec3' })).toBe(false);
    // Vaga de outro curso não serve.
    expect(fitsStudent(civilEc3, { course: 'eletrica', curriculum: 'ec3' })).toBe(false);
    expect(fitsStudent(unitEc3, { course: 'eletrica', curriculum: 'ec3' })).toBe(true);
    expect(fitsStudent(unitEc3, { course: 'eletrica', curriculum: 'dcn' })).toBe(false);
    // Turma só do Instituto de Química não serve para Engenharia Química.
    expect(fitsStudent(['Obrigatória: IQ - para toda a Unidade'], { course: 'quimica' })).toBe(
      false,
    );
    expect(
      fitsStudent(['Obrigatória: EP - Engenharia Metalúrgica - EC-3'], {
        course: 'materiais-metalurgica-nuclear',
        curriculum: 'ec3',
      }),
    ).toBe(true);
    expect(
      fitsStudent(['Obrigatória: EP - Engenharia de Petróleo - EC 3'], {
        course: 'minas-petroleo',
        curriculum: 'ec3',
      }),
    ).toBe(true);
    // Mecânica não conta para Mecatrônica.
    expect(
      fitsStudent(['Obrigatória: EP - Engenharia Mecânica (EC-DCN)'], {
        course: 'mecatronica',
        curriculum: 'dcn',
      }),
    ).toBe(false);
    // Sem detalhe de vagas, a turma fica; turma da Poli só com vaga livre também.
    expect(fitsStudent([], { course: 'civil' })).toBe(true);
    expect(
      fitsStudent(['Optativa Livre: Qualquer Unidade da USP'], {
        course: 'naval',
        curriculum: 'dcn',
      }),
    ).toBe(true);
    // Turma reservada à FEA sai, mesmo com vaga livre.
    expect(
      fitsStudent(
        ['Obrigatória: FEA - Bacharelado em Atuária', 'Optativa Livre: Qualquer Unidade da USP'],
        {
          course: 'eletrica',
        },
      ),
    ).toBe(false);
    expect(reservedForCourse(civilEc3, { course: 'civil' })).toBe(true);
    expect(reservedForCourse(civilEc3, { course: 'civil', curriculum: 'dcn' })).toBe(false);
    expect(
      requiredEc3(
        [
          { subjectCode: 'PEF0001', groups: civilEc3 },
          { subjectCode: 'PEF0002', groups: civilDcn },
        ],
        'civil',
      ),
    ).toEqual(['PEF0001']);
  });

  test('semestre letivo pelo código da turma', () => {
    expect(periodOf('2026210')?.key).toBe('2026.2');
    expect(periodOf('2026301')?.key).toBe('2026.2');
    expect(periodOf('2027101')?.key).toBe('2027.1');
    expect(availablePeriods(['2026201', '2027101', '2026301']).map((period) => period.key)).toEqual(
      ['2026.2', '2027.1'],
    );
  });
});

// No site antigo, a segunda parte do teste conferia o montador contra a força bruta com as turmas
// reais de cada curso. Aqui, com turmas sorteadas (sempre as mesmas, pela semente fixa).
test('montador: igual à força bruta, sem choque e com a prática junto da teórica', () => {
  let seed = 42;
  const random = (max: number) => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31;
    return seed % max;
  };
  const slot = (): Slot => {
    const start = 420 + random(14) * 60;
    return [random(5), start, start + 100];
  };

  for (let round = 0; round < 40; round++) {
    const subjects: { code: string; sections: BuilderSection[] }[] = [];
    for (let s = 0; s < 2 + random(4); s++) {
      const code = `S${s}`;
      const sections: BuilderSection[] = [];
      for (let t = 0; t < 1 + random(3); t++) {
        sections.push({ subjectCode: code, code: `T${t}`, theoryCode: null, schedule: [slot()] });
        for (let p = 0; p < random(3); p++) {
          sections.push({
            subjectCode: code,
            code: `T${t}P${p}`,
            theoryCode: `T${t}`,
            schedule: [slot()],
          });
        }
      }
      subjects.push({ code, sections });
    }
    const list: BuilderSubject[] = subjects.map((subject) => ({
      code: subject.code,
      options: groupBySchedule(optionsOf(subject.sections)),
    }));
    const { combinations, truncated } = combine(list, 100_000);
    expect(truncated).toBe(false);

    const seen = new Set<string>();
    for (const choice of combinations) {
      const options = choice.map((index, subjectIndex) => list[subjectIndex].options[index]);
      for (let a = 0; a < options.length; a++) {
        for (let b = a + 1; b < options.length; b++) {
          expect(clashes(options[a].schedule, options[b].schedule)).toBe(false);
        }
        for (const alternative of options[a].alternatives) {
          for (const item of alternative.sections) {
            expect(item.subjectCode).toBe(list[a].code);
            if (item.theoryCode) {
              expect(alternative.sections.some((other) => other.code === item.theoryCode)).toBe(
                true,
              );
            }
          }
        }
      }
      const key = choice.join(',');
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }

    // Força bruta: todas as combinações possíveis, contando as sem choque.
    const total = list.reduce((product, subject) => product * subject.options.length, 1);
    let free = 0;
    for (let n = 0; n < total; n++) {
      let rest = n;
      const schedules = list.map((subject) => {
        const index = rest % subject.options.length;
        rest = Math.floor(rest / subject.options.length);
        return subject.options[index].schedule;
      });
      let ok = true;
      for (let a = 0; a < schedules.length && ok; a++) {
        for (let b = a + 1; b < schedules.length && ok; b++) {
          if (clashes(schedules[a], schedules[b])) ok = false;
        }
      }
      if (ok) free++;
    }
    expect(combinations.length).toBe(free);
    if (free === 0 && list.length === 2) expect(incompatiblePairs(list)).toHaveLength(1);
  }
});

// ---------- Salas livres e turmas ----------

const occupation = (partial: Partial<Occupation>): Occupation => ({
  roomId: 1,
  startsMin: 560,
  endsMin: 660,
  kind: 'class',
  subjectCode: 'AAA0001',
  classCode: '2027101',
  ...partial,
});

const rooms: Room[] = [
  { id: 1, building: 'Prédio B', name: 'Sala 2', capacity: 40, floor: 1, accessible: false },
  { id: 2, building: 'Prédio A', name: 'Sala 10', capacity: 60, floor: 0, accessible: true },
  { id: 3, building: 'Prédio A', name: 'Sala 9', capacity: null, floor: null, accessible: false },
];

test('salas: estado num horário, com ocupações encadeadas', () => {
  const day = [
    occupation({ startsMin: 560, endsMin: 660 }),
    occupation({ startsMin: 660, endsMin: 760, kind: 'meeting', subjectCode: null }),
  ];
  expect(statusLabel(roomStatus(day, 600))).toBe('Aula de AAA0001 até 12h40');
  expect(statusLabel(roomStatus(day, 500))).toBe('livre até 9h20');
  expect(statusLabel(roomStatus(day, 800))).toBe('livre o resto do dia');

  const buildings = roomsByBuilding(rooms, [occupation({ roomId: 2 })], 600);
  expect(buildings.map((group) => group.building)).toEqual(['Prédio A', 'Prédio B']);
  // As livres primeiro; entre as livres, ordem natural do nome.
  expect(buildings[0].rooms.map(({ room }) => room.name)).toEqual(['Sala 9', 'Sala 10']);
});

const sectionRow = (partial: Partial<SectionRow>): SectionRow => ({
  subjectCode: 'AAA0001',
  code: '2027101',
  subjectName: 'Disciplina de Teste',
  kind: 'Teórica',
  theoryCode: null,
  schedule: [[0, 560, 660]],
  seats: 40,
  enrolled: 10,
  seatGroups: [],
  ...partial,
});

test('turmas: JupiterWeb com a sala do USPolis, só do semestre escolhido', () => {
  const subjects = buildSubjects(
    [
      sectionRow({
        schedule: [
          [0, 560, 660],
          [2, 560, 660],
        ],
      }),
      sectionRow({ code: '2026201' }),
      sectionRow({ subjectCode: 'BBB0002', subjectName: 'Cálculo de Teste' }),
    ],
    [
      {
        subjectCode: 'AAA0001',
        classCode: '2027101',
        subjectName: null,
        weekDay: 0,
        startsMin: 560,
        endsMin: 660,
        roomId: 1,
      },
      // Turma que só o USPolis tem.
      {
        subjectCode: 'CCC0003',
        classCode: '2027150',
        subjectName: 'Só no USPolis',
        weekDay: 4,
        startsMin: 480,
        endsMin: 580,
        roomId: null,
      },
    ],
    '2027.1',
  );
  const first = subjects.get('AAA0001')!;
  expect(first.sections.map((item) => item.code)).toEqual(['2027101']);
  expect(first.sections[0].meetings).toEqual([
    { day: 0, start: 560, end: 660, roomId: 1 },
    { day: 2, start: 560, end: 660, roomId: null },
  ]);
  expect(subjects.get('CCC0003')?.name).toBe('Só no USPolis');

  expect(searchSubjects(subjects, 'calculo').map((subject) => subject.code)).toEqual(['BBB0002']);
  expect(searchSubjects(subjects, 'aaa').map((subject) => subject.code)).toEqual(['AAA0001']);
  expect(searchSubjects(subjects, 'a')).toEqual([]);

  const { blocks, missing } = timetableBlocks(
    ['AAA0001|2027101', 'BBB0002|2027101', 'ZZZ0009|1'],
    subjects,
  );
  expect(missing).toEqual(['ZZZ0009|1']);
  // AAA e BBB na segunda às 9h20: choque.
  expect(blocks.filter((block) => block.conflict)).toHaveLength(2);
});

test('minha grade: o link leva a grade e recusa o que não é turma', () => {
  const keys = ['AAA0001|2027101', 'BBB0002|2027102'];
  expect(encodeTimetable(keys)).toBe('AAA0001~2027101.BBB0002~2027102');
  expect(decodeTimetable(encodeTimetable(keys))).toEqual(keys);
  expect(decodeTimetable('<script>.aaa~1.AAA0001~2027101.AAA0001~2027101')).toEqual([
    'AAA0001|2027101',
  ]);
  expect(decodeTimetable(null)).toEqual([]);
});

test('minha grade: .ics com aulas semanais a partir da primeira ocorrência', () => {
  const subjects = buildSubjects([sectionRow({ schedule: [[2, 560, 660]] })], [], null);
  const { blocks } = timetableBlocks(['AAA0001|2027101'], subjects);
  // 21/12/2026 é uma segunda: a aula de quarta começa em 23/12.
  const ics = buildTimetableIcs(
    blocks,
    new Map(rooms.map((room) => [room.id, room])),
    '2026-12-21',
  );
  expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
  expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(ics).toContain('DTSTART;TZID=America/Sao_Paulo:20261223T092000');
  expect(ics).toContain('DTEND;TZID=America/Sao_Paulo:20261223T110000');
  expect(ics).toContain('RRULE:FREQ=WEEKLY');
  expect(ics).toContain('LOCATION:Sala a definir');
  for (const line of ics.split('\r\n')) {
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  }
});

// ---------- Leitura do JupiterWeb ----------

// Página com a estrutura da obterTurma (tabelas aninhadas, entidades HTML), com nomes inventados.
const cell = (text: string) => `<td><font><span>${text}</span></font></td>`;
const jupiterPage = `
<table><tr><td><b>Disciplina: AAA0001 - Disciplina de Teste com Pr&aacute;tica</b></td></tr></table>
<table><tr><td><div><table>
  <tr>${cell('C&oacute;digo\n da Turma:')}${cell('2027101  ')}</tr>
  <tr>${cell('In&iacute;cio:')}${cell('01/03/2027')}</tr>
  <tr>${cell('Tipo\n da Turma:')}${cell('Te&oacute;rica   ')}</tr>
</table>
<table>
  <tr>${cell('Hor&aacute;rio')}<td>&nbsp;</td><td>&nbsp;</td>${cell('Prof(a)')}</tr>
  <tr>${cell(' qui')}${cell(' 14:00')}${cell(' 16:40 ')}${cell('(R) Pessoa Exemplo Um')}</tr>
  <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td>${cell('Pessoa Exemplo Dois')}</tr>
  <tr>${cell(' seg')}${cell(' 08:00')}${cell(' 09:40 ')}${cell('Pessoa Exemplo Um')}</tr>
</table>
<table>
  <tr><td colspan="2">&nbsp;</td>${cell('Vagas')}${cell('Inscritos')}${cell('Pendentes')}${cell('Matriculados')}</tr>
  <tr>${cell('Obrigat&oacute;ria')}${cell('25')}${cell('13')}${cell('0')}${cell('4')}</tr>
  <tr><td>&nbsp;</td>${cell('EP - Engenharia Civil - EC-3')}${cell('20')}${cell('8')}${cell('0')}${cell('3')}</tr>
  <tr><td>&nbsp;</td>${cell('FAU - Dupla Forma&ccedil;&atilde;o')}${cell('5')}${cell('5')}${cell('0')}${cell('1')}</tr>
</table></div></td></tr></table>
<table><tr><td><div><table>
  <tr>${cell('C&oacute;digo da Turma:')}${cell('2027111')}</tr>
  <tr>${cell('C&oacute;digo da Turma Te&oacute;rica:')}${cell('2027101')}</tr>
  <tr>${cell('Tipo da Turma:')}${cell('Pr&aacute;tica Vinculada')}</tr>
</table>
<table>
  <tr>${cell('Hor&aacute;rio')}<td>&nbsp;</td><td>&nbsp;</td>${cell('Prof(a)')}</tr>
  <tr>${cell('sex')}${cell('10:00')}${cell('11:40')}${cell('Pessoa Exemplo Tr&ecirc;s')}</tr>
</table></div></td></tr></table>`;

test('JupiterWeb: turmas, horários, vínculo e vagas, sem professores', () => {
  const { name, sections } = parseSections(jupiterPage);
  expect(name).toBe('Disciplina de Teste com Prática');
  expect(sections).toEqual([
    {
      code: '2027101',
      kind: 'Teórica',
      theoryCode: '',
      schedule: [
        [3, 840, 1000],
        [0, 480, 580],
      ],
      seats: 25,
      enrolled: 4,
      seatGroups: [
        ['Obrigatória: EP - Engenharia Civil - EC-3', 20, 3],
        ['Obrigatória: FAU - Dupla Formação', 5, 1],
      ],
    },
    {
      code: '2027111',
      kind: 'Prática Vinculada',
      theoryCode: '2027101',
      schedule: [[4, 600, 700]],
      seats: 0,
      enrolled: 0,
      seatGroups: [],
    },
  ]);
  expect(JSON.stringify(sections)).not.toContain('Pessoa');
  expect(parseSections('<p>Não existe oferecimento para a sigla AAA0001</p>').sections).toEqual([]);
});

// ---------- A tela, com dados de exemplo no lugar do banco ----------

// Quarta-feira, 10 de março de 2027, 10h em São Paulo.
const fixedNow = new Date('2027-03-10T10:00:00-03:00');

const fixtures: Record<string, unknown[]> = {
  source_checks: [
    { source: 'uspolis', checked_at: '2027-03-10T12:15:00Z' },
    { source: 'jupiterweb', checked_at: '2027-03-10T06:30:00Z' },
  ],
  rooms: [
    {
      id: 1,
      building: 'Prédio de Teste A',
      name: 'Sala A-01',
      capacity: 70,
      floor: 1,
      accessible: false,
    },
    {
      id: 2,
      building: 'Prédio de Teste A',
      name: 'Sala A-02',
      capacity: 40,
      floor: 0,
      accessible: true,
    },
    {
      id: 3,
      building: 'Prédio de Teste B',
      name: 'Sala B-01',
      capacity: 60,
      floor: 2,
      accessible: true,
    },
  ],
  room_occupations: [
    {
      room_id: 1,
      starts_min: 560,
      ends_min: 660,
      kind: 'class',
      subject_code: 'AAA0001',
      class_code: '2027101',
    },
    {
      room_id: 3,
      starts_min: 660,
      ends_min: 720,
      kind: 'meeting',
      subject_code: null,
      class_code: null,
    },
  ],
  class_rooms: [
    {
      subject_code: 'AAA0001',
      class_code: '2027101',
      subject_name: 'Disciplina A de Teste',
      week_day: 0,
      starts_min: 560,
      ends_min: 660,
      room_id: 1,
    },
    {
      subject_code: 'AAA0001',
      class_code: '2027101',
      subject_name: 'Disciplina A de Teste',
      week_day: 2,
      starts_min: 560,
      ends_min: 660,
      room_id: 1,
    },
  ],
  class_sections: [
    {
      subject_code: 'AAA0001',
      code: '2027101',
      subject_name: 'Disciplina A de Teste',
      kind: 'Teórica',
      theory_code: null,
      schedule: [
        [0, 560, 660],
        [2, 560, 660],
      ],
      seats: 60,
      enrolled: 30,
      seat_groups: [['Obrigatória: EP - para toda a Unidade', 60, 30]],
    },
    {
      subject_code: 'AAA0001',
      code: '2027102',
      subject_name: 'Disciplina A de Teste',
      kind: 'Teórica',
      theory_code: null,
      schedule: [
        [1, 560, 660],
        [3, 560, 660],
      ],
      seats: 60,
      enrolled: 60,
      seat_groups: [],
    },
    {
      subject_code: 'BBB0002',
      code: '2027101',
      subject_name: 'Laboratório B de Teste',
      kind: 'Teórica',
      theory_code: null,
      schedule: [[0, 840, 940]],
      seats: 40,
      enrolled: 5,
      seat_groups: [],
    },
    {
      subject_code: 'BBB0002',
      code: '2027111',
      subject_name: 'Laboratório B de Teste',
      kind: 'Prática Vinculada',
      theory_code: '2027101',
      schedule: [[2, 840, 940]],
      seats: 20,
      enrolled: 2,
      seat_groups: [],
    },
    {
      subject_code: 'BBB0002',
      code: '2027112',
      subject_name: 'Laboratório B de Teste',
      kind: 'Prática Vinculada',
      theory_code: '2027101',
      schedule: [[1, 560, 660]],
      seats: 20,
      enrolled: 2,
      seat_groups: [],
    },
    {
      subject_code: 'CCC0003',
      code: '2027101',
      subject_name: 'Disciplina C de Outra Unidade',
      kind: 'Teórica',
      theory_code: null,
      schedule: [[4, 560, 660]],
      seats: 40,
      enrolled: 10,
      seat_groups: [['Obrigatória: FEA - Bacharelado de Teste', 40, 10]],
    },
  ],
};

async function mockDatabase(page: Page) {
  await page.clock.setFixedTime(fixedNow);
  await page.route('**/rest/v1/**', (route) => {
    const table = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    return route.fulfill({ json: fixtures[table] ?? [] });
  });
}

function elementsPastRightEdge(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('#root *'))
      .filter((element) => {
        const box = element.getBoundingClientRect();
        return box.width > 0 && box.right > window.innerWidth + 1;
      })
      .slice(0, 5)
      .map((element) => `${element.tagName} "${element.textContent?.slice(0, 40)}"`),
  );
}

test('salas e grade: HTML estático com título, descrição e h1', async ({ request }) => {
  const html = await (await request.get('guide/rooms')).text();
  expect(html).toContain('<title>Salas e grade · Grêmio Politécnico</title>');
  expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/);
  expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
});

for (const width of [375, 1024, 1440]) {
  test(`salas e grade em ${width} px: sem erros e nada passando da tela`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await mockDatabase(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('guide/rooms');
    await expect(page.getByText('Às 10h, 2 de 3 salas')).toBeVisible();
    await page.screenshot({ path: `screenshots/web/salas-${width}.png`, fullPage: true });
    expect(await elementsPastRightEdge(page)).toEqual([]);

    await page.getByRole('tab', { name: 'Montador de grade' }).click();
    await page.getByLabel('Acrescentar disciplina').fill('teste');
    await page.getByRole('button', { name: 'AAA0001 Disciplina A de Teste' }).click();
    await page.getByLabel('Acrescentar disciplina').fill('BBB');
    await page.getByRole('button', { name: 'BBB0002 Laboratório B de Teste' }).click();
    await expect(page.getByText('3 grades sem choque de horário')).toBeVisible();
    await page.screenshot({ path: `screenshots/web/salas-montador-${width}.png`, fullPage: true });
    expect(await elementsPastRightEdge(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('salas livres: por prédio, com até quando', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await expect(
    page.getByRole('heading', { level: 3, name: 'Prédio de Teste A: 1 de 2 livres' }),
  ).toBeVisible();
  await expect(page.getByText('livre o resto do dia')).toBeVisible();
  await expect(page.getByText('livre até 11h')).toBeVisible();
  // Mostrar as ocupadas.
  await page.getByRole('checkbox', { name: 'Só as livres' }).click();
  await expect(page.getByText('Aula de AAA0001 até 11h')).toBeVisible();
  await page.getByRole('radio', { name: 'Prédio de Teste B' }).click();
  await expect(page.getByRole('heading', { level: 3, name: /Prédio de Teste A/ })).toHaveCount(0);
});

test('onde é a minha aula, minha grade, .ics e link', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await page.getByRole('tab', { name: 'Onde é a minha aula' }).click();
  await page.getByLabel('Disciplina').fill('disciplina a');
  await expect(page.getByText('seg 9h20–11h, Prédio de Teste A Sala A-01')).toBeVisible();
  await expect(page.getByText('60 matriculados de 60 vagas (lotada)')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Turma 2027101 de AAA0001 na minha grade' }).click();
  await expect(page.getByRole('tab', { name: 'Minha grade (1)' })).toBeVisible();

  await page.getByRole('tab', { name: 'Minha grade (1)' }).click();
  await expect(
    page.getByText(/9h20–11h AAA0001 Disciplina A de Teste, turma 2027101/).first(),
  ).toBeVisible();

  await page.setViewportSize({ width: 375, height: 900 });
  await page.screenshot({ path: 'screenshots/web/salas-grade-375.png' });
  expect(await elementsPastRightEdge(page)).toEqual([]);

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar para o calendário (.ics)' }).click();
  expect((await download).suggestedFilename()).toBe('minha-grade-poli.ics');

  // A grade fica no aparelho: some e volta com a página.
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Minha grade (1)' })).toBeVisible();
});

test('link compartilhado: mostra a grade de outra pessoa sem trocar a sua', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms?grade=BBB0002~2027101.BBB0002~2027111');
  await expect(page.getByText('Esta grade veio de um link.')).toBeVisible();
  await expect(
    page.getByText(/14h–15h40 BBB0002 Laboratório B de Teste, turma 2027111/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Voltar para a minha' }).click();
  await expect(page.getByText('Sua grade está vazia.')).toBeVisible();
});

test('montador: ordena, troca de grade e leva para a minha grade', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await page.getByRole('tab', { name: 'Montador de grade' }).click();
  await page.getByLabel('Acrescentar disciplina').fill('AAA');
  await page.getByRole('button', { name: 'AAA0001 Disciplina A de Teste' }).click();
  await page.getByLabel('Acrescentar disciplina').fill('BBB');
  await page.getByRole('button', { name: 'BBB0002 Laboratório B de Teste' }).click();
  // AAA: 2027101 (seg e qua 9h20) ou 2027102 (ter e qui 9h20). BBB: teórica de seg 14h com a
  // prática de qua 14h ou a de ter 9h20. A de ter 9h20 choca com 2027102: 3 grades.
  await expect(page.getByText('3 grades sem choque de horário')).toBeVisible();
  await page.getByRole('radio', { name: 'Menos dias na Poli' }).click();
  await expect(page.getByText('1 de 3')).toBeVisible();
  await page.getByRole('button', { name: 'Próxima grade' }).click();
  await expect(page.getByText('2 de 3')).toBeVisible();

  // A disciplina de outra unidade fica sem turma com o filtro da Poli.
  await page.getByLabel('Acrescentar disciplina').fill('CCC');
  await page.getByRole('button', { name: /CCC0003/ }).click();
  await expect(page.getByText('Sem turma para CCC0003.')).toBeVisible();
  await page.getByRole('button', { name: 'Tirar CCC0003 do montador' }).click();

  await page.getByRole('button', { name: 'Usar esta grade' }).click();
  await expect(page.getByRole('tab', { name: 'Minha grade (3)' })).toBeVisible();
});

test('sem internet: usa a cópia guardada; sem cópia, avisa', async ({ page, context }) => {
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.clock.setFixedTime(fixedNow);
  await page.goto('guide/rooms');
  await expect(page.getByText('Não foi possível carregar as salas')).toBeVisible({
    timeout: 15_000,
  });

  await context.unroute('**/rest/v1/**');
  await mockDatabase(page);
  await page.reload();
  await expect(page.getByText('Às 10h, 2 de 3 salas')).toBeVisible();

  await page.unroute('**/rest/v1/**');
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  await expect(page.getByText('Às 10h, 2 de 3 salas')).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando os dados salvos')).toBeVisible({
    timeout: 15_000,
  });
});
