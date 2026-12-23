import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Disciplinas da Poli: o catálogo (sigla, nome e créditos), as do 1º semestre de cada curso e a
// ficha de cada uma (ementa, objetivos, programa, avaliação e bibliografia). Tudo vem das tabelas
// disciplines, courses e course_disciplines, que o banco preenche a partir do JupiterWeb
// (docs/backend.md#disciplinas). O app nunca fala com o JupiterWeb.
// O catálogo (umas 1.700 linhas curtas) vem de uma vez e fica no aparelho, para a busca funcionar
// sem internet. A ficha, mais longa, vem uma a uma, quando alguém abre, e também fica guardada.

export type CatalogDiscipline = {
  code: string;
  name: string;
  creditsClass: number | null;
  creditsWork: number | null;
  // A ficha já foi buscada no JupiterWeb (mesmo que ele não a tenha).
  checked: boolean;
};

export type CourseDiscipline = { code: string; kind: 'required' | 'elective' | 'free' };

export type Course = { id: string; name: string; firstSemester: CourseDiscipline[] };

export type DisciplineCatalog = { disciplines: CatalogDiscipline[]; courses: Course[] };

export type Ficha = {
  code: string;
  name: string;
  creditsClass: number | null;
  creditsWork: number | null;
  summary: string | null;
  objectives: string | null;
  program: string | null;
  evaluation: string | null;
  criteria: string | null;
  recovery: string | null;
  bibliography: string | null;
  // Quando a ficha foi buscada no JupiterWeb; vazio se ainda não foi.
  checkedAt: string | null;
  // Os cursos que têm a disciplina no 1º semestre. Falta nas cópias guardadas antes deste campo.
  courses?: string[];
};

const catalogKey = 'disciplines:catalog';
const fichaKey = (code: string) => `disciplines:ficha:${code}`;
// A API devolve no máximo 1.000 linhas por pedido.
const pageSize = 1000;

type CatalogRow = {
  code: string;
  name: string;
  credits_class: number | null;
  credits_work: number | null;
  checked_at: string | null;
};

type CourseRow = {
  id: string;
  name: string;
  course_disciplines: { discipline_code: string; kind: CourseDiscipline['kind'] }[];
};

const kindOrder = { required: 0, elective: 1, free: 2 };

async function fetchAllDisciplines(): Promise<CatalogRow[]> {
  const rows: CatalogRow[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('disciplines')
      .select('code, name, credits_class, credits_work, checked_at')
      .order('code')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...(data as CatalogRow[]));
    if (data.length < pageSize) return rows;
  }
}

// O catálogo inteiro e o 1º semestre de cada curso, e guarda uma cópia no aparelho.
export async function fetchDisciplineCatalog(): Promise<DisciplineCatalog> {
  const [rows, courses] = await Promise.all([
    fetchAllDisciplines(),
    supabase
      .from('courses')
      .select('id, name, course_disciplines(discipline_code, kind)')
      .eq('course_disciplines.semester', 1)
      .order('name'),
  ]);
  if (courses.error) throw courses.error;

  const disciplines = rows.map((row) => ({
    code: row.code,
    name: row.name,
    creditsClass: row.credits_class,
    creditsWork: row.credits_work,
    checked: row.checked_at !== null,
  }));
  const names = new Map(disciplines.map((item) => [item.code, item.name]));
  const catalog: DisciplineCatalog = {
    disciplines,
    courses: (courses.data as CourseRow[]).map((course) => ({
      id: course.id,
      name: course.name,
      firstSemester: course.course_disciplines
        .map((item) => ({ code: item.discipline_code, kind: item.kind }))
        .sort(
          (a, b) =>
            kindOrder[a.kind] - kindOrder[b.kind] ||
            (names.get(a.code) ?? '').localeCompare(names.get(b.code) ?? '', 'pt-BR'),
        ),
    })),
  };
  await writeItem(catalogKey, JSON.stringify(catalog));
  return catalog;
}

export async function readCachedDisciplineCatalog(): Promise<DisciplineCatalog | null> {
  return readJson<DisciplineCatalog>(catalogKey);
}

type FichaRow = Omit<CatalogRow, 'checked_at'> & {
  summary: string | null;
  objectives: string | null;
  program: string | null;
  evaluation: string | null;
  criteria: string | null;
  recovery: string | null;
  bibliography: string | null;
  checked_at: string | null;
  course_disciplines: { courses: { name: string } | null }[];
};

const fichaColumns =
  'code, name, credits_class, credits_work, summary, objectives, program, evaluation, criteria, recovery, bibliography, checked_at';

// A ficha de uma disciplina e os cursos que a têm no 1º semestre, num pedido só; null se a sigla
// não está no catálogo.
export async function fetchFicha(code: string): Promise<Ficha | null> {
  const { data, error } = await supabase
    .from('disciplines')
    .select(`${fichaColumns}, course_disciplines(courses(name))`)
    .eq('code', code)
    .eq('course_disciplines.semester', 1)
    .maybeSingle();
  if (error) throw error;
  const row = data as FichaRow | null;
  const ficha = row && {
    code: row.code,
    name: row.name,
    creditsClass: row.credits_class,
    creditsWork: row.credits_work,
    summary: row.summary,
    objectives: row.objectives,
    program: row.program,
    evaluation: row.evaluation,
    criteria: row.criteria,
    recovery: row.recovery,
    bibliography: row.bibliography,
    checkedAt: row.checked_at,
    courses: [
      ...new Set(
        row.course_disciplines.flatMap((item) => (item.courses ? [item.courses.name] : [])),
      ),
    ].sort((a, b) => a.localeCompare(b, 'pt-BR')),
  };
  if (ficha) await writeItem(fichaKey(code), JSON.stringify(ficha));
  return ficha;
}

export async function readCachedFicha(code: string): Promise<Ficha | null> {
  return readJson<Ficha>(fichaKey(code));
}

async function readJson<T>(key: string): Promise<T | null> {
  const saved = await readItem(key);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as T;
  } catch {
    return null;
  }
}

// A sigla como aparece no endereço da ficha: maiúscula e sem espaços ("mat 2453" → "MAT2453").
export function cleanCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase();
}

// "4 créditos" ou "4 créditos-aula e 2 créditos-trabalho". Vazio se não há créditos.
export function creditsText(creditsClass: number | null, creditsWork: number | null): string {
  const work = creditsWork ?? 0;
  const lecture = creditsClass ?? 0;
  if (!lecture && !work) return '';
  const plural = (n: number) => (n === 1 ? '' : 's');
  if (!work) return `${lecture} crédito${plural(lecture)}`;
  return `${lecture} crédito${plural(lecture)}-aula e ${work} crédito${plural(work)}-trabalho`;
}

export const kindLabels: Record<CourseDiscipline['kind'], string | null> = {
  required: null,
  elective: 'optativa eletiva',
  free: 'optativa livre',
};

// Os cursos que têm a disciplina no 1º semestre.
export function firstSemesterCourses(catalog: DisciplineCatalog, code: string): Course[] {
  return catalog.courses.filter((course) =>
    course.firstSemester.some((item) => item.code === code),
  );
}

// Onde a disciplina é dada, pelo departamento ou unidade que a sigla indica: PME é da Mecânica,
// MAT do IME, 4323 da Física. Vale para a maioria das turmas; a sala de cada turma está no
// JupiterWeb. Os prédios vêm do site antigo e ainda precisam ser conferidos (a tela avisa).
const places: [RegExp, string][] = [
  [/^PRO|^0303/, 'No prédio da Engenharia de Produção, na Poli'],
  [/^P(CC|EF|HA|TR)|^0313/, 'No prédio da Engenharia Civil e Ambiental (Paula Souza), na Poli'],
  [/^P(CS|EA|SI|TC)|^0323/, 'No prédio da Engenharia Elétrica e de Computação, na Poli'],
  [/^P(ME|MR|NV)/, 'No prédio da Engenharia Mecânica, Mecatrônica e Naval, na Poli'],
  [/^PMI/, 'No prédio da Engenharia de Minas e de Petróleo, na Poli'],
  [/^PMT/, 'No prédio da Engenharia Metalúrgica, de Materiais e Nuclear, na Poli'],
  [/^PQI/, 'No prédio da Engenharia Química, no conjunto das Químicas'],
  [/^03|^2000/, 'No Biênio, o prédio das disciplinas comuns da Poli'],
  [/^MA[CPTE]/, 'No Instituto de Matemática e Estatística (IME)'],
  [/^43|^F(AP|GE|MA|NC|EP|MT)/, 'No Instituto de Física (IF)'],
  [/^A(CA|GG|GA)/, 'No Instituto de Astronomia, Geofísica e Ciências Atmosféricas (IAG)'],
  [/^21|^IO/, 'No Instituto Oceanográfico (IO)'],
  [/^Q(FL|BQ|FA|IM)/, 'No Instituto de Química (IQ)'],
  [/^G(MG|SA|MP|SE)|^044/, 'No Instituto de Geociências (IGc)'],
  [/^FB/, 'Na Faculdade de Ciências Farmacêuticas (FCF)'],
  [/^EA[CDE]/, 'Na Faculdade de Economia, Administração e Contabilidade (FEA)'],
  [/^AU[PTH]/, 'Na Faculdade de Arquitetura e Urbanismo (FAU)'],
  [/^FL|^FS/, 'Na Faculdade de Filosofia, Letras e Ciências Humanas (FFLCH)'],
  [/^BI[BOZ]/, 'No Instituto de Biociências (IB)'],
  [/^BM/, 'No Instituto de Ciências Biomédicas (ICB)'],
  [/^H(SA|EP|SP)/, 'Na Faculdade de Saúde Pública, fora da Cidade Universitária'],
];

// A frase de onde a disciplina é dada, ou null quando a sigla não indica a unidade.
export function placeOf(code: string): string | null {
  return places.find(([pattern]) => pattern.test(code))?.[1] ?? null;
}

// O projeto que mapeou o caminho até os dados públicos do JupiterWeb.
export const uspMcpUrl = 'https://github.com/CaioCastro1/mcp-usp';

// A ficha no próprio JupiterWeb, que tem também os requisitos e as turmas.
export function jupiterUrl(code: string): string {
  return `https://uspdigital.usp.br/jupiterweb/obterDisciplina?sgldis=${encodeURIComponent(code)}`;
}

// As disciplinas que estão na grade de algum curso da Poli, com o que a descrição da página
// precisa. Só para o build do site, que gera um HTML para cada uma.
export type GradeDiscipline = {
  code: string;
  name: string;
  // As partes da ficha que o JupiterWeb tem, em palavras ("ementa", "programa"...).
  parts: string[];
  hasCredits: boolean;
};

type GradeRow = {
  code: string;
  name: string;
  credits_class: number | null;
  credits_work: number | null;
  summary: string | null;
  program: string | null;
  evaluation: string | null;
  bibliography: string | null;
};

export async function fetchGradeDisciplines(): Promise<GradeDiscipline[]> {
  const rows: GradeRow[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('disciplines')
      .select(
        'code, name, credits_class, credits_work, summary, program, evaluation, bibliography, course_disciplines!inner(semester)',
      )
      .order('code')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...(data as GradeRow[]));
    if (data.length < pageSize) break;
  }
  return rows.map((row) => ({
    code: row.code,
    name: row.name,
    parts: [
      row.summary && 'ementa',
      row.program && 'programa',
      row.evaluation && 'avaliação',
      row.bibliography && 'bibliografia',
    ].filter((part): part is string => Boolean(part)),
    hasCredits: Boolean(row.credits_class || row.credits_work),
  }));
}

// A página em uma frase, para a descrição. Só promete as partes da ficha que existem.
export function fichaDescription({ name, code, parts, hasCredits }: GradeDiscipline): string {
  const items = [...(hasCredits ? ['créditos'] : []), ...parts];
  if (items.length === 0) {
    return `${name} (${code}), disciplina da grade da Poli, com o link para a ficha no JupiterWeb da USP.`;
  }
  const list =
    items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
  return `${list[0].toUpperCase()}${list.slice(1)} de ${name} (${code}), segundo o JupiterWeb da USP.`;
}
