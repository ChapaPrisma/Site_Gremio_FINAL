import { expect, test, type Page } from '@playwright/test';

import { parseSections } from '../supabase/functions/sync-class-sections/parse';
import {
  clashes,
  combine,
  groupBySchedule,
  incompatiblePairs,
  openToPoli,
  requiredInEc3,
  optionsOf,
  periodOf,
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
  filterRooms,
  freeCurve,
  occupationsByRoom,
  parseTime,
  periodsOf,
  roomsByBuilding,
  roomStatus,
  roomTone,
  searchSubjects,
  statusLabel,
  syncMinutesBetween,
  timetableBlocks,
  type Occupation,
  type Room,
  type RoomFilter,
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

  test('grupos de vagas: turma aberta à Poli', () => {
    expect(openToPoli(['Obrigatória: EP - Engenharia Civil - EC-3'])).toBe(true);
    // Sem detalhe de vagas, a turma fica; turma só com vaga livre também.
    expect(openToPoli([])).toBe(true);
    expect(openToPoli(['Optativa Livre: Qualquer Unidade da USP'])).toBe(true);
    // Reservada a outra unidade sai, mesmo com vaga livre.
    expect(openToPoli(['Obrigatória: IQ - para toda a Unidade'])).toBe(false);
    expect(
      openToPoli([
        'Obrigatória: FEA - Bacharelado em Atuária',
        'Optativa Livre: Qualquer Unidade da USP',
      ]),
    ).toBe(false);
  });

  test('semestre letivo pelo código da turma', () => {
    expect(periodOf('2026210')?.key).toBe('2026.2');
    expect(periodOf('2026301')?.key).toBe('2026.2');
    expect(periodOf('2027101')?.key).toBe('2027.1');
    expect(periodsOf(['2026201', '2027101', '2026301']).map((period) => period.key)).toEqual([
      '2026.2',
      '2027.1',
    ]);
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
  date: '2027-03-10',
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

  const byRoom = occupationsByRoom(
    [occupation({ roomId: 2 }), occupation({ roomId: 3, date: '2027-03-11' })],
    '2027-03-10',
  );
  const buildings = roomsByBuilding(rooms, byRoom, 600);
  expect(buildings.map((group) => group.building)).toEqual(['Prédio A', 'Prédio B']);
  // Ordem natural do nome, e o outro dia não conta.
  expect(buildings[0].rooms.map(({ room }) => room.name)).toEqual(['Sala 9', 'Sala 10']);
  expect(buildings[0].rooms.map(({ status }) => status.free)).toEqual([true, false]);

  // Das 7h às 23h, de meia em meia hora: às 9h30 (o 6º ponto) a sala 2 está ocupada.
  const curve = freeCurve(rooms, byRoom);
  expect(curve).toHaveLength(32);
  expect(curve.slice(4, 9)).toEqual([3, 2, 2, 2, 3]);
});

test('salas: filtros e a cor de cada quadrado', () => {
  const none = { building: null, minCapacity: 0, accessible: false };
  const ids = (filter: Partial<RoomFilter>) =>
    filterRooms([...rooms, { ...rooms[0], id: 4, name: 'Remoto' }], { ...none, ...filter }).map(
      (room) => room.id,
    );
  // Aula a distância não é sala.
  expect(ids({})).toEqual([1, 2, 3]);
  expect(ids({ building: 'Prédio A' })).toEqual([2, 3]);
  // Sem capacidade publicada, a sala não aparece para quem pede um tamanho.
  expect(ids({ minCapacity: 40 })).toEqual([1, 2]);
  expect(ids({ accessible: true })).toEqual([2]);

  const day = [occupation({ startsMin: 560, endsMin: 660 })];
  expect(roomTone(roomStatus(day, 480), 480)).toBe('free');
  expect(roomTone(roomStatus(day, 510), 510)).toBe('short');
  expect(roomTone(roomStatus(day, 600), 600)).toBe('busy');
});

test('horário escrito à mão', () => {
  expect(['14:00', '14h', '14h30', '9:05', ' 8 '].map(parseTime)).toEqual([
    840, 840, 870, 545, 480,
  ]);
  expect(['', '25:00', '10:75', 'tarde'].map(parseTime)).toEqual([null, null, null, null]);
});

test('vagas: turma do meu curso e do meu currículo', () => {
  const civil = { course: '3023-3000', curriculum: 'dcn' as const };
  const group = (name: string) => [`Obrigatória: EP - ${name}`];
  expect(openToPoli(group('Engenharia Civil (EC-DCN)'), civil)).toBe(true);
  expect(openToPoli(group('Engenharia Civil - EC-3'), civil)).toBe(false);
  expect(openToPoli(group('Engenharia Naval (EC-DCN)'), civil)).toBe(false);
  expect(openToPoli(group('para toda a Unidade'), civil)).toBe(true);
  expect(openToPoli(['Optativa Livre: Qualquer Unidade da USP'], civil)).toBe(true);
  // Sem curso escolhido, qualquer turma da Poli serve.
  expect(openToPoli(group('Engenharia Naval (EC-DCN)'))).toBe(true);

  const sections = [
    { subjectCode: 'BBB0002', groups: group('Engenharia Civil - EC 3') },
    { subjectCode: 'AAA0001', groups: group('Engenharia Civil - EC-3') },
    { subjectCode: 'AAA0001', groups: group('Engenharia Civil - EC-3') },
    { subjectCode: 'CCC0003', groups: group('Engenharia Civil (EC-DCN)') },
  ];
  expect(requiredInEc3(sections, '3023-3000')).toEqual(['AAA0001', 'BBB0002']);
});

const sectionRow = (partial: Partial<SectionRow>): SectionRow => ({
  subjectCode: 'AAA0001',
  code: '2027101',
  kind: 'Teórica',
  theoryCode: null,
  schedule: [[0, 560, 660]],
  seats: 40,
  enrolled: 10,
  seatGroups: [],
  startsOn: null,
  endsOn: null,
  ...partial,
});

const names = new Map([
  ['AAA0001', 'Disciplina de Teste'],
  ['BBB0002', 'Cálculo de Teste'],
]);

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
      sectionRow({ subjectCode: 'BBB0002' }),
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
    names,
    '2027.1',
  );
  const first = subjects.get('AAA0001')!;
  expect(first.name).toBe('Disciplina de Teste');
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
  const subjects = buildSubjects([sectionRow({ schedule: [[2, 560, 660]] })], [], names, null);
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
  // Sem data de fim no JupiterWeb, a série não tem fim.
  expect(ics).toContain('RRULE:FREQ=WEEKLY\r\n');
  expect(ics).toContain('LOCATION:Sala a definir');
  for (const line of ics.split('\r\n')) {
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  }
});

test('minha grade: .ics do início ao fim da turma, sem turma que já acabou', () => {
  const subjects = buildSubjects(
    [
      sectionRow({ schedule: [[2, 560, 660]], startsOn: '2027-03-01', endsOn: '2027-07-07' }),
      sectionRow({ subjectCode: 'BBB0002', code: '2026201', endsOn: '2026-12-01' }),
    ],
    [],
    names,
    null,
  );
  const { blocks } = timetableBlocks(['AAA0001|2027101', 'BBB0002|2026201'], subjects);
  const ics = buildTimetableIcs(blocks, new Map(), '2026-12-21');
  // 01/03/2027 é uma segunda: a primeira aula de quarta é em 03/03.
  expect(ics).toContain('DTSTART;TZID=America/Sao_Paulo:20270303T092000');
  // Até o último minuto de 07/07/2027 em São Paulo, em UTC.
  expect(ics).toContain('RRULE:FREQ=WEEKLY;UNTIL=20270708T025959Z');
  expect(ics).not.toContain('BBB0002');
});

test('salas: o atraso do USPolis não conta a madrugada', () => {
  const at = (iso: string) => new Date(iso).getTime();
  // Última consulta às 23h15, agora 6h10: 45 + 10 minutos de busca.
  expect(syncMinutesBetween(at('2027-03-09T23:15:00-03:00'), at('2027-03-10T06:10:00-03:00'))).toBe(
    55,
  );
  // Das 9h às 13h do mesmo dia: 4 horas.
  expect(syncMinutesBetween(at('2027-03-10T09:00:00-03:00'), at('2027-03-10T13:00:00-03:00'))).toBe(
    240,
  );
  // Um dia inteiro parado: 18 horas de busca.
  expect(syncMinutesBetween(at('2027-03-09T10:00:00-03:00'), at('2027-03-10T10:00:00-03:00'))).toBe(
    18 * 60,
  );
});

// ---------- Leitura do JupiterWeb ----------

// Página com a estrutura da obterTurma (tabelas aninhadas, entidades HTML), com nomes inventados.
const cell = (text: string) => `<td><font><span>${text}</span></font></td>`;
const jupiterPage = `
<table><tr><td><b>Disciplina: AAA0001 - Disciplina de Teste com Pr&aacute;tica</b></td></tr></table>
<table><tr><td><div><table>
  <tr>${cell('C&oacute;digo\n da Turma:')}${cell('2027101  ')}</tr>
  <tr>${cell('In&iacute;cio:')}${cell('01/03/2027')}</tr>
  <tr>${cell('Fim:')}${cell('\n        07/07/2027')}</tr>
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
  const { sections } = parseSections(jupiterPage);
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
      startsOn: '2027-03-01',
      endsOn: '2027-07-07',
    },
    {
      code: '2027111',
      kind: 'Prática Vinculada',
      theoryCode: '2027101',
      schedule: [[4, 600, 700]],
      seats: 0,
      enrolled: 0,
      seatGroups: [],
      startsOn: '',
      endsOn: '',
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
      date: '2027-03-10',
      starts_min: 560,
      ends_min: 660,
      kind: 'class',
      subject_code: 'AAA0001',
      class_code: '2027101',
    },
    {
      room_id: 3,
      date: '2027-03-10',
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
      kind: 'Teórica',
      theory_code: null,
      schedule: [
        [0, 560, 660],
        [2, 560, 660],
      ],
      seats: 60,
      enrolled: 30,
      seat_groups: [['Obrigatória: EP - para toda a Unidade', 60, 30]],
      starts_on: '2027-03-01',
      ends_on: '2027-07-07',
    },
    {
      subject_code: 'AAA0001',
      code: '2027102',
      kind: 'Teórica',
      theory_code: null,
      schedule: [
        [1, 560, 660],
        [3, 560, 660],
      ],
      seats: 60,
      enrolled: 60,
      seat_groups: [],
      starts_on: '2027-03-01',
      ends_on: '2027-07-07',
    },
    {
      subject_code: 'BBB0002',
      code: '2027101',
      kind: 'Teórica',
      theory_code: null,
      schedule: [[0, 840, 940]],
      seats: 40,
      enrolled: 5,
      seat_groups: [],
      starts_on: '2027-03-01',
      ends_on: '2027-07-07',
    },
    {
      subject_code: 'BBB0002',
      code: '2027111',
      kind: 'Prática Vinculada',
      theory_code: '2027101',
      schedule: [[2, 840, 940]],
      seats: 20,
      enrolled: 2,
      seat_groups: [],
      starts_on: '2027-03-01',
      ends_on: '2027-07-07',
    },
    {
      subject_code: 'BBB0002',
      code: '2027112',
      kind: 'Prática Vinculada',
      theory_code: '2027101',
      schedule: [[1, 560, 660]],
      seats: 20,
      enrolled: 2,
      seat_groups: [],
      starts_on: '2027-03-01',
      ends_on: '2027-07-07',
    },
    {
      subject_code: 'CCC0003',
      code: '2027101',
      kind: 'Teórica',
      theory_code: null,
      schedule: [[4, 560, 660]],
      seats: 40,
      enrolled: 10,
      seat_groups: [['Obrigatória: FEA - Bacharelado de Teste', 40, 10]],
      starts_on: '2027-03-01',
      ends_on: '2027-07-07',
    },
  ],
  courses: [
    {
      id: '3023-3000',
      name: 'Engenharia Civil',
      course_disciplines: [
        { discipline_code: 'AAA0001', semester: 1 },
        { discipline_code: 'DDD0004', semester: 1 },
        { discipline_code: 'BBB0002', semester: 3 },
        { discipline_code: 'DDD0004', semester: 3 },
      ],
    },
  ],
  disciplines: [
    { code: 'AAA0001', name: 'Disciplina A de Teste' },
    { code: 'BBB0002', name: 'Laboratório B de Teste' },
    { code: 'CCC0003', name: 'Disciplina C de Outra Unidade' },
    { code: 'DDD0004', name: 'Disciplina sem turma' },
  ],
};

async function mockDatabase(page: Page, overrides: Record<string, unknown[]> = {}) {
  await page.clock.setFixedTime(fixedNow);
  await page.route('**/rest/v1/**', (route) => {
    const table = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    return route.fulfill({ json: overrides[table] ?? fixtures[table] ?? [] });
  });
}

// O montador fica na segunda aba de "Monte a sua grade".
const later = (page: Page) => page.getByRole('tab', { name: 'Do 3º semestre em diante' });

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
    await expect(page.getByText('salas livres agora, segundo o USPolis')).toBeVisible();
    await page.screenshot({ path: `screenshots/web/salas-${width}.png`, fullPage: true });
    expect(await elementsPastRightEdge(page)).toEqual([]);

    await later(page).click();
    await page.getByLabel('Acrescentar disciplina').fill('teste');
    await page.getByRole('button', { name: 'AAA0001 Disciplina A de Teste' }).click();
    await page.getByLabel('Acrescentar disciplina').fill('BBB');
    await page.getByRole('button', { name: 'BBB0002 Laboratório B de Teste' }).click();
    await expect(page.getByText('3 grades sem choque de horário')).toBeVisible();
    await page.screenshot({ path: `screenshots/web/salas-montador-${width}.png`, fullPage: true });
    expect(await elementsPastRightEdge(page)).toEqual([]);

    await page.getByRole('button', { name: 'Usar esta grade' }).click();
    await expect(page.getByRole('button', { name: 'Compartilhar o link' })).toBeVisible();
    await page.screenshot({ path: `screenshots/web/salas-grade-${width}.png`, fullPage: true });
    expect(await elementsPastRightEdge(page)).toEqual([]);

    await page.getByLabel('Disciplina', { exact: true }).fill('disciplina a');
    await expect(page.getByText('seg 9h20–11h, Prédio de Teste A Sala A-01').first()).toBeVisible();
    await page.screenshot({ path: `screenshots/web/salas-busca-${width}.png`, fullPage: true });
    expect(await elementsPastRightEdge(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('salas livres: a curva e os dias mudam o mapa, e a sala abre o dia dela', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await expect(page.getByText('salas livres agora, segundo o USPolis')).toBeVisible();
  const first = page.getByRole('button', { name: /^Sala A-01:/ });
  await expect(first).toHaveAccessibleName('Sala A-01: Aula de AAA0001 até 11h');
  await expect(page.getByRole('button', { name: 'Sala B-01: livre até 11h' })).toBeVisible();

  // Às 8h está tudo livre; "Voltar para agora" volta às 10h.
  await page.getByRole('slider', { name: 'Horário' }).fill('480');
  await expect(page.getByText('salas livres às 8h, segundo o USPolis')).toBeVisible();
  await expect(first).toHaveAccessibleName('Sala A-01: livre até 9h20');
  await page.getByRole('button', { name: 'Voltar para agora' }).click();
  await expect(first).toHaveAccessibleName(/^Sala A-01: Aula/);

  await first.click();
  const dialog = page.getByRole('dialog', { name: 'Sala A-01' });
  await expect(dialog.getByText('Prédio de Teste A, até 70 pessoas, 1º andar.')).toBeVisible();
  await expect(dialog.getByRole('listitem')).toHaveText('9h20–11h Aula de AAA0001');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  // Amanhã não há nada marcado.
  await page.getByRole('radio', { name: 'Amanhã' }).click();
  await expect(page.getByText('salas livres amanhã, às 10h, segundo o USPolis')).toBeVisible();
  await expect(first).toHaveAccessibleName('Sala A-01: livre o resto do dia');
});

test('salas livres: filtros de prédio, tamanho e acesso', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  const tiles = page.locator('.room-tile');
  await expect(tiles).toHaveCount(3);
  await page.getByRole('checkbox', { name: 'Só as livres' }).click();
  await expect(tiles).toHaveCount(2);
  await page.getByRole('radio', { name: '40 ou mais' }).click();
  await page.getByRole('checkbox', { name: 'Acessível' }).click();
  await expect(page.getByText('de 2 com os filtros escolhidos')).toBeVisible();
  await page.getByRole('radio', { name: 'Prédio de Teste B' }).click();
  await expect(tiles).toHaveCount(1);
  await page.getByRole('radio', { name: '80 ou mais' }).click();
  await expect(page.getByText('Nenhuma sala com esses filtros.')).toBeVisible();
});

test('1º ano: marca a turma de cada obrigatória do curso', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await page.getByRole('radio', { name: 'Civil' }).click();
  await expect(page.getByText('São 2 obrigatórias no 1º semestre.')).toBeVisible();
  await expect(page.getByText('Sem turma publicada neste semestre.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Turma 2027101 de AAA0001 na minha grade' }).click();
  await expect(page.getByText('1 de 2 obrigatórias já estão na sua grade.')).toBeVisible();
  // O curso fica guardado no aparelho.
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Civil' })).toBeChecked();
});

test('montador: puxa as obrigatórias e respeita o horário reservado', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await later(page).click();
  await page.getByRole('radio', { name: 'Civil' }).click();
  await page.getByRole('radio', { name: 'Em 2025 ou depois' }).click();
  await page.getByRole('button', { name: 'Puxar as obrigatórias do 3º semestre' }).click();
  await expect(page.getByText('Sem turma com horário publicada agora: DDD0004.')).toBeVisible();
  await expect(page.getByText('2 grades sem choque de horário')).toBeVisible();

  // Estágio na terça de manhã: sobra a prática de quarta.
  await page.getByRole('button', { name: 'Reservar um horário' }).click();
  await page.getByLabel('O que é').fill('Estágio');
  await page.getByRole('radio', { name: 'terça' }).click();
  await page.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(page.getByText('Escreva o começo e o fim')).toBeVisible();
  await page.getByLabel('Das').fill('9:00');
  await page.getByLabel('Às', { exact: true }).fill('12h');
  await page.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(page.getByText('1 grade sem choque de horário')).toBeVisible();
  await page.getByRole('button', { name: 'Tirar Estágio' }).click();
  await expect(page.getByText('2 grades sem choque de horário')).toBeVisible();
});

test('onde é a minha aula, minha grade, .ics e link', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await page.getByLabel('Disciplina', { exact: true }).fill('disciplina a');
  await expect(page.getByText('seg 9h20–11h, Prédio de Teste A Sala A-01')).toBeVisible();
  await expect(page.getByText('60 matriculados de 60 vagas (lotada)')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Turma 2027101 de AAA0001 na minha grade' }).click();
  await expect(page.getByRole('button', { name: 'Minha grade (1)' })).toBeVisible();

  // Na tela larga, o quadro da semana; no celular, a lista por dia.
  await page.getByRole('button', { name: 'Minha grade (1)' }).click();
  const monday = page.getByRole('list', { name: 'segunda' }).getByRole('listitem');
  await expect(monday).toHaveText('AAA00019h20–11h, Prédio de Teste A Sala A-01');
  await expect(monday).toBeInViewport();
  const line = page.getByText(/9h20–11h AAA0001 Disciplina A de Teste, turma 2027101/).first();
  await expect(line).toBeHidden();

  await page.setViewportSize({ width: 375, height: 900 });
  await expect(line).toBeVisible();
  await expect(monday).toBeHidden();
  await page.screenshot({ path: 'screenshots/web/salas-grade-375.png' });
  expect(await elementsPastRightEdge(page)).toEqual([]);

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar para o calendário (.ics)' }).click();
  expect((await download).suggestedFilename()).toBe('minha-grade-poli.ics');

  // A grade fica no aparelho: some e volta com a página.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Minha grade (1)' })).toBeVisible();
});

test('link compartilhado: mostra a grade de outra pessoa sem trocar a sua', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms?grade=BBB0002~2027101.BBB0002~2027111');
  await expect(page.getByText('Esta grade veio de um link.')).toBeVisible();
  await expect(page.getByRole('list', { name: 'quarta' }).getByRole('listitem')).toHaveText(
    'BBB000214h–15h40, sala a definir',
  );
  await page.getByRole('button', { name: 'Voltar para a minha' }).click();
  await expect(page.getByText('Sua grade está vazia.')).toBeVisible();
});

test('montador: ordena, troca de grade e leva para a minha grade', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms');
  await later(page).click();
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
  await expect(
    page.getByText(/os filtros acima escondem todas as turmas de CCC0003/).first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Tirar CCC0003 do montador' }).click();

  await page.getByRole('button', { name: 'Usar esta grade' }).click();
  await expect(page.getByRole('button', { name: 'Minha grade (3)' })).toBeVisible();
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
  await expect(page.getByText('salas livres agora, segundo o USPolis')).toBeVisible();

  await page.unroute('**/rest/v1/**');
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  await expect(page.getByText('salas livres agora, segundo o USPolis')).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando os dados salvos')).toBeVisible({
    timeout: 15_000,
  });
});

test('salas livres: aviso de atraso do USPolis sem contar a madrugada', async ({ page }) => {
  // Às 10h, a última consulta foi às 23h15 da véspera: 4h de busca perdidas (6h às 10h).
  await mockDatabase(page, {
    source_checks: [{ source: 'uspolis', checked_at: '2027-03-10T02:15:00Z' }],
  });
  await page.goto('guide/rooms');
  await expect(page.getByText(/O USPolis não responde desde/)).toBeVisible();
  // Às 10h, a última consulta foi às 9h15: tudo certo.
  await page.unroute('**/rest/v1/**');
  await mockDatabase(page);
  await page.reload();
  await expect(page.getByText('salas livres agora, segundo o USPolis')).toBeVisible();
  await expect(page.getByText(/O USPolis não responde desde/)).toHaveCount(0);
});

test('semestre: a busca abre no do USPolis, o montador no mais novo', async ({ page }) => {
  await mockDatabase(page, {
    class_sections: [
      ...fixtures.class_sections,
      {
        subject_code: 'DDD0004',
        code: '2027201',
        kind: 'Teórica',
        theory_code: null,
        schedule: [[0, 480, 580]],
        seats: 30,
        enrolled: 0,
        seat_groups: [],
        starts_on: '2027-08-02',
        ends_on: '2027-12-04',
      },
    ],
  });
  await page.goto('guide/rooms');
  // Dois grupos de semestre: o da busca e o do montador.
  const periods = page.getByRole('radiogroup', { name: 'Semestre', exact: true });
  await expect(periods.nth(0).getByRole('radio', { name: '1º semestre de 2027' })).toBeChecked();
  await expect(periods.nth(1).getByRole('radio', { name: '2º semestre de 2027' })).toBeChecked();
});

test('montador: disciplina sem turma com horário', async ({ page }) => {
  await mockDatabase(page, {
    class_sections: [
      ...fixtures.class_sections,
      {
        subject_code: 'DDD0004',
        code: '2027101',
        kind: 'Teórica',
        theory_code: null,
        schedule: [],
        seats: 30,
        enrolled: 0,
        seat_groups: [],
        starts_on: null,
        ends_on: null,
      },
    ],
  });
  await page.goto('guide/rooms');
  await later(page).click();
  await page.getByLabel('Acrescentar disciplina').fill('DDD');
  await page.getByRole('button', { name: 'DDD0004 Disciplina sem turma' }).click();
  await expect(page.getByText(/DDD0004 não tem turma com horário neste semestre/)).toBeVisible();
  await expect(
    page.getByText('As turmas desta disciplina ainda não têm horário publicado.'),
  ).toBeVisible();
});

test('minha grade: a impressão leva só a grade', async ({ page }) => {
  await mockDatabase(page);
  await page.goto('guide/rooms?grade=AAA0001~2027101');
  await page.getByRole('button', { name: 'Usar como a minha grade' }).click();
  await expect(page.getByRole('button', { name: 'Imprimir ou salvar em PDF' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(
    page.getByText(/9h20–11h AAA0001 Disciplina A de Teste, turma 2027101/).first(),
  ).toBeVisible();
  for (const hidden of [
    page.getByRole('heading', { level: 1, name: 'Salas e grade' }),
    page.getByRole('link', { name: '← Aluno' }),
    page.getByRole('heading', { name: 'Salas livres' }),
    page.getByRole('button', { name: 'Imprimir ou salvar em PDF' }),
    page.getByRole('button', { name: 'Tirar AAA0001 da grade' }),
    page.getByRole('navigation').first(),
    page.getByText('Quase tudo nesta página é do USPolis'),
  ]) {
    await expect(hidden).toBeHidden();
  }
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.screenshot({ path: 'screenshots/web/salas-impressao.png', fullPage: true });
});
