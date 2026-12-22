// Montador de grade: dadas as disciplinas que a pessoa quer cursar, todas as combinações de turmas
// sem choque de horário, e notas para ordenar (janelas, dias na Poli, horários).
//
// A ideia vem do MatrUSP (https://github.com/matrusp/matrusp); o código é próprio. Lógica pura,
// sem banco nem tela: testada em e2e/rooms.spec.ts e reaproveitada pelo app.
//
// Uma opção de uma disciplina é o que se escolhe de uma vez: a turma teórica e, se ela tiver
// turmas práticas vinculadas, uma delas junto (no JupiterWeb, a prática aponta para a teórica em
// "Código da Turma Teórica").

// [dia (0 = segunda), início, fim], em minutos desde a meia-noite.
export type Slot = [number, number, number];

export type BuilderSection = {
  subjectCode: string;
  code: string;
  // Turma teórica a que esta prática está vinculada; null se nenhuma.
  theoryCode: string | null;
  schedule: Slot[];
};

export type Option = { sections: BuilderSection[]; keys: string[]; schedule: Slot[] };

// Opções com o mesmo horário (só muda a turma) viram uma só, com as turmas como alternativas.
export type GroupedOption = { schedule: Slot[]; alternatives: Option[] };

export type BuilderSubject = { code: string; options: GroupedOption[] };

export const sectionKey = (section: Pick<BuilderSection, 'subjectCode' | 'code'>) =>
  `${section.subjectCode}|${section.code}`;

// Opções de uma disciplina. `sections` são as turmas que a pessoa aceita (já filtradas); `all`,
// todas as da disciplina no semestre: uma prática cuja teórica existe mas foi filtrada NÃO vale
// sozinha, e uma teórica cujas práticas foram todas filtradas também não.
export function optionsOf(sections: BuilderSection[], all: BuilderSection[] = sections): Option[] {
  const options: BuilderSection[][] = [];
  for (const theory of sections.filter((section) => !section.theoryCode)) {
    const practices = sections.filter((section) => section.theoryCode === theory.code);
    const practicesExist = all.some((section) => section.theoryCode === theory.code);
    if (practices.length === 0) {
      if (!practicesExist) options.push([theory]);
    } else {
      for (const practice of practices) options.push([theory, practice]);
    }
  }
  // Prática cuja teórica não é oferecida no semestre: vale sozinha.
  for (const practice of sections) {
    if (practice.theoryCode && !all.some((section) => section.code === practice.theoryCode)) {
      options.push([practice]);
    }
  }
  return options.map((list) => ({
    sections: list,
    keys: list.map(sectionKey),
    schedule: list.flatMap((section) => section.schedule),
  }));
}

// O número de grades passa a ser o de horários diferentes de verdade.
export function groupBySchedule(options: Option[]): GroupedOption[] {
  const groups = new Map<string, GroupedOption>();
  for (const option of options) {
    const key = option.schedule
      .map((slot) => slot.join(','))
      .sort()
      .join(';');
    const group = groups.get(key) ?? { schedule: option.schedule, alternatives: [] };
    group.alternatives.push(option);
    groups.set(key, group);
  }
  return [...groups.values()];
}

// Aula que termina quando a outra começa não é choque.
export function clashes(a: Slot[], b: Slot[]): boolean {
  return a.some(([dayA, startA, endA]) =>
    b.some(([dayB, startB, endB]) => dayA === dayB && startA < endB && startB < endA),
  );
}

// Todas as combinações sem choque (o índice da opção escolhida em cada disciplina), até o limite.
// As disciplinas com menos opções vão primeiro, para a busca cortar cedo o que não dá.
export function combine(
  subjects: BuilderSubject[],
  limit = 3000,
): { combinations: number[][]; truncated: boolean } {
  const order = subjects
    .map((_, index) => index)
    .sort((a, b) => subjects[a].options.length - subjects[b].options.length);
  const combinations: number[][] = [];
  const choice = new Array<number>(subjects.length);
  let truncated = false;

  function step(depth: number, taken: Slot[]) {
    if (combinations.length >= limit) {
      truncated = true;
      return;
    }
    if (depth === order.length) {
      combinations.push(choice.slice());
      return;
    }
    const index = order[depth];
    subjects[index].options.forEach((option, optionIndex) => {
      if (combinations.length >= limit || clashes(option.schedule, taken)) return;
      choice[index] = optionIndex;
      step(depth + 1, taken.concat(option.schedule));
    });
  }

  step(0, []);
  return { combinations, truncated };
}

// Pares de disciplinas que não cabem juntas de jeito nenhum.
export function incompatiblePairs(subjects: BuilderSubject[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (let i = 0; i < subjects.length; i++) {
    for (let j = i + 1; j < subjects.length; j++) {
      const a = subjects[i].options;
      const b = subjects[j].options;
      if (
        a.length > 0 &&
        b.length > 0 &&
        a.every((x) => b.every((y) => clashes(x.schedule, y.schedule)))
      ) {
        pairs.push([subjects[i].code, subjects[j].code]);
      }
    }
  }
  return pairs;
}

export type Scores = {
  // Minutos de janela entre aulas no mesmo dia.
  gaps: number;
  days: number;
  // Média, entre os dias com aula, do início da primeira e do fim da última aula.
  start: number;
  end: number;
};

export function scores(slots: Slot[]): Scores {
  const byDay = new Map<number, [number, number][]>();
  for (const [day, start, end] of slots) {
    byDay.set(day, [...(byDay.get(day) ?? []), [start, end]]);
  }
  let gaps = 0;
  let start = 0;
  let end = 0;
  for (const classes of byDay.values()) {
    classes.sort((a, b) => a[0] - b[0]);
    let until = classes[0][1];
    for (let i = 1; i < classes.length; i++) {
      gaps += Math.max(0, classes[i][0] - until);
      until = Math.max(until, classes[i][1]);
    }
    start += classes[0][0];
    end += until;
  }
  const count = byDay.size || 1;
  return { gaps, days: byDay.size, start: start / count, end: end / count };
}

export type SortOrder = 'gaps' | 'days' | 'late' | 'early';

export const sortOrders: Record<
  SortOrder,
  { label: string; compare: (a: Scores, b: Scores) => number }
> = {
  gaps: { label: 'Menos janelas', compare: (a, b) => a.gaps - b.gaps || a.days - b.days },
  days: { label: 'Menos dias na Poli', compare: (a, b) => a.days - b.days || a.gaps - b.gaps },
  late: { label: 'Começa mais tarde', compare: (a, b) => b.start - a.start || a.gaps - b.gaps },
  early: { label: 'Termina mais cedo', compare: (a, b) => a.end - b.end || a.gaps - b.gaps },
};

// ---------- Quem pode se matricular em cada turma (pelos grupos de vagas do JupiterWeb) ----------

// Palavras que aparecem nos grupos de vagas de cada curso.
export const courseKeywords: Record<string, string[]> = {
  civil: ['civil'],
  ambiental: ['ambiental'],
  computacao: ['computacao'],
  eletrica: ['eletrica', 'eletronica e de sistemas'],
  mecanica: ['mecanica'],
  mecatronica: ['mecatronica'],
  producao: ['producao'],
  quimica: ['quimica'],
  naval: ['naval'],
  'materiais-metalurgica-nuclear': ['materiais', 'metalurg', 'nuclear'],
  'minas-petroleo': ['minas', 'petroleo'],
};

// Currículo: "dcn" (entrou a partir de 2025), "ec3" (antes) ou "" (não informado).
export type Student = { course?: string; curriculum?: '' | 'dcn' | 'ec3' };

export function withoutAccents(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

const isPoli = (group: string) => /(^|: )EP\b/.test(group);
const curriculumOf = (group: string) =>
  /\bDCN\b/.test(group) ? 'dcn' : /EC[ -]?3/i.test(group) ? 'ec3' : '';

// A turma serve para a pessoa? `groups`: nomes dos grupos de vagas da turma. Só sai a turma
// reservada explicitamente para outros: muitas disciplinas dos departamentos da Poli não listam
// vaga para o curso, só "Optativa Livre: Qualquer Unidade da USP", e os alunos se matriculam nelas
// normalmente. Turma sem detalhe de vagas também fica.
export function fitsStudent(
  groups: string[],
  { course = '', curriculum = '' }: Student = {},
): boolean {
  if (groups.length === 0) return true;
  const poli = groups.filter(isPoli);
  // Reservada (como obrigatória) a outra unidade: IQ, IF, IME, FEA...
  if (poli.length === 0) return !groups.some((group) => /^Obrigat/.test(group));
  const keywords = courseKeywords[course];
  return poli.some((group) => {
    const plain = withoutAccents(group);
    const groupCurriculum = curriculumOf(group);
    if (curriculum && groupCurriculum && groupCurriculum !== curriculum) return false;
    if (/toda a unidade/.test(plain)) return true;
    if (!keywords) return true;
    if (keywords.some((word) => plain.includes(word))) return true;
    // Grupo da EP que não é de outro curso.
    return !/engenharia|ciclo|habilitacao/.test(plain);
  });
}

// A turma tem vaga reservada para o curso (e, se informado, para o currículo)?
export function reservedForCourse(
  groups: string[],
  { course = '', curriculum = '' }: Student = {},
) {
  const keywords = courseKeywords[course];
  if (!keywords) return false;
  return groups.some(
    (group) =>
      isPoli(group) &&
      keywords.some((word) => withoutAccents(group).includes(word)) &&
      (!curriculum || !curriculumOf(group) || curriculumOf(group) === curriculum),
  );
}

// Obrigatórias do currículo antigo (EC-3) de um curso oferecidas no semestre. O JupiterWeb não
// publica a grade do EC-3: este é o único jeito público de saber o que os veteranos cursam.
export function requiredEc3(sections: { subjectCode: string; groups: string[] }[], course: string) {
  const keywords = courseKeywords[course];
  if (!keywords) return [];
  const codes = new Set<string>();
  for (const section of sections) {
    if (
      section.groups.some(
        (group) =>
          /^Obrigat/.test(group) &&
          isPoli(group) &&
          curriculumOf(group) === 'ec3' &&
          keywords.some((word) => withoutAccents(group).includes(word)),
      )
    ) {
      codes.add(section.subjectCode);
    }
  }
  return [...codes].sort();
}

// ---------- Semestre letivo das turmas ----------

// O código da turma começa pelo ano e pelo período: 20262xx (2026, 2º semestre), 20263xx (cursos
// quadrimestrais, junto do 2º semestre), 20271xx (2027, 1º semestre). Perto da matrícula, o
// JupiterWeb mostra os dois semestres juntos: a tela escolhe um.
export type Period = { year: number; term: 1 | 2; key: string };

export function periodOf(sectionCode: string): Period | null {
  const year = Number(sectionCode.slice(0, 4));
  if (!Number.isFinite(year) || year <= 2000) return null;
  const term = sectionCode[4] === '1' ? 1 : 2;
  return { year, term, key: `${year}.${term}` };
}

export function availablePeriods(sectionCodes: string[]): Period[] {
  const periods = new Map<string, Period>();
  for (const code of sectionCodes) {
    const period = periodOf(code);
    if (period) periods.set(period.key, period);
  }
  return [...periods.values()].sort((a, b) => a.year - b.year || a.term - b.term);
}
