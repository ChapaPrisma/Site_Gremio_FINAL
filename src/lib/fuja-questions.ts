import { pdfUrl, type Exam } from './fujas';
import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Questões do Fuja de uma matéria e prova (P2 ou P3): tópicos, padrões, provas analisadas e
// cada questão, com a página do PDF do enunciado e da resolução. Vem das tabelas
// fuja_taxonomies, fuja_topics, fuja_patterns, fuja_papers e fuja_questions, geradas por
// scripts/fujas/questoes.mjs (docs/fujas.md). A partir delas a tela monta o Raio-X, o banco de
// questões e o simulado. Cada prova aberta fica guardada no aparelho para abrir sem internet.

export type Topic = { slug: string; name: string; group: string };
export type Pattern = { code: string; name: string; recognize: string; method: string };

export type Paper = {
  id: string;
  // O título do catálogo: "2024", "2024 (reoferecimento)", "Questões antigas".
  label: string;
  // Ressalva do catálogo, como "Prova parcial: só a Q3."
  note: string | null;
  year: number | null;
  durationMin: number | null;
  complementary: boolean;
  statementUrl: string;
  solutionUrl: string;
};

export type Question = {
  id: string;
  paperId: string;
  number: number;
  points: number | null;
  summary: string;
  topics: string[];
  // O primeiro é o padrão principal.
  patterns: string[];
  statementPage: number;
  solutionPage: number;
  voided: boolean;
};

export type ExamQuestions = {
  draft: boolean;
  // Duração sugerida para o simulado da matéria, quando o material tem. Cópia antiga não tem.
  mockDurationMin?: number | null;
  summary: string | null;
  topics: Topic[];
  patterns: Pattern[];
  // Da mais recente para a mais antiga.
  papers: Paper[];
  questions: Question[];
};

type PaperRow = {
  id: string;
  year: number | null;
  duration_min: number | null;
  complementary: boolean;
  statement_path: string;
  solution_path: string;
  catalog: { title: string; note: string | null } | null;
  fuja_questions: {
    id: string;
    number: number;
    points: number | null;
    summary: string;
    topics: string[];
    patterns: string[];
    statement_page: number;
    solution_page: number;
    voided: boolean;
  }[];
};

const cacheKey = (slug: string, exam: Exam) => `fujas:questions:${slug}:${exam}`;

export async function fetchExamQuestions(slug: string, exam: Exam): Promise<ExamQuestions | null> {
  const match = { subject_slug: slug, exam };
  const [taxonomy, topics, patterns, papers] = await Promise.all([
    supabase
      .from('fuja_taxonomies')
      .select('draft, summary, mock_duration_min')
      .match(match)
      .maybeSingle(),
    supabase.from('fuja_topics').select('slug, name, group_name').match(match).order('position'),
    supabase
      .from('fuja_patterns')
      .select('code, name, recognize, method')
      .match(match)
      .order('position'),
    supabase
      .from('fuja_papers')
      .select(
        'id, year, duration_min, complementary, statement_path, solution_path, ' +
          'catalog:fuja_files!fuja_papers_statement_path_fkey(title, note), ' +
          'fuja_questions(id, number, points, summary, topics, patterns, statement_page, solution_page, voided)',
      )
      .match(match)
      .order('position'),
  ]);
  for (const result of [taxonomy, topics, patterns, papers]) if (result.error) throw result.error;

  // Matéria ou prova sem questões analisadas.
  if (!taxonomy.data) {
    await writeItem(cacheKey(slug, exam), JSON.stringify(null));
    return null;
  }

  const paperRows = papers.data as unknown as PaperRow[];
  const data: ExamQuestions = {
    draft: taxonomy.data.draft,
    mockDurationMin: taxonomy.data.mock_duration_min,
    summary: taxonomy.data.summary,
    topics: (topics.data ?? []).map((t) => ({ slug: t.slug, name: t.name, group: t.group_name })),
    patterns: patterns.data ?? [],
    papers: paperRows.map((p) => ({
      id: p.id,
      label: p.catalog?.title ?? (p.year ? String(p.year) : p.id),
      note: p.catalog?.note ?? null,
      year: p.year,
      durationMin: p.duration_min,
      complementary: p.complementary,
      statementUrl: pdfUrl(p.statement_path),
      solutionUrl: pdfUrl(p.solution_path),
    })),
    questions: paperRows.flatMap((p) =>
      [...p.fuja_questions]
        .sort((a, b) => a.number - b.number)
        .map((q) => ({
          id: q.id,
          paperId: p.id,
          number: q.number,
          points: q.points === null ? null : Number(q.points),
          summary: q.summary,
          topics: q.topics,
          patterns: q.patterns,
          statementPage: q.statement_page,
          solutionPage: q.solution_page,
          voided: q.voided,
        })),
    ),
  };
  await writeItem(cacheKey(slug, exam), JSON.stringify(data));
  return data;
}

// A cópia guardada desta prova; vazia também quando a prova não tem questões analisadas.
export async function readCachedExamQuestions(
  slug: string,
  exam: Exam,
): Promise<ExamQuestions | null> {
  const saved = await readItem(cacheKey(slug, exam));
  if (!saved) return null;
  try {
    return JSON.parse(saved) as ExamQuestions | null;
  } catch {
    return null;
  }
}

// Endereço do PDF já na página da questão. O "#page=N" funciona nos leitores de PDF dos
// navegadores; um leitor que não o entende abre na primeira página.
export function pageUrl(url: string, page: number): string {
  return `${url}#page=${page}`;
}

// --- Raio-X ---

// Provas que entram nas contas: o material complementar (origem incerta) fica de fora.
export function countedPapers(data: ExamQuestions): Paper[] {
  return data.papers.filter((paper) => !paper.complementary);
}

// Provas em que toda questão tem valor: só elas entram no peso de cada tópico.
function papersWithPoints(data: ExamQuestions): Paper[] {
  return countedPapers(data).filter((paper) => {
    const questions = data.questions.filter((q) => q.paperId === paper.id);
    return questions.length > 0 && questions.every((q) => q.points !== null);
  });
}

export type TopicStat = {
  topic: Topic;
  // Em quantas das provas contadas o tópico apareceu.
  papers: number;
  // Quanto da nota, de 10, as questões com o tópico valeram em média; vazio sem provas com valor.
  weight: number | null;
};

export type XRay = {
  papers: Paper[];
  excluded: Paper[];
  // Quantas provas dão o peso; 0 quando nenhuma informa o valor de todas as questões.
  weightedPapers: number;
  // Do que mais caiu para o que menos caiu; quem não caiu fica no fim.
  topics: TopicStat[];
};

export function xRay(data: ExamQuestions): XRay {
  const papers = countedPapers(data);
  const weighted = papersWithPoints(data);
  const inPaper = (paper: Paper) => data.questions.filter((q) => q.paperId === paper.id);
  const topics = data.topics.map((topic) => {
    const count = papers.filter((paper) =>
      inPaper(paper).some((q) => q.topics.includes(topic.slug)),
    ).length;
    let weight: number | null = null;
    if (weighted.length > 0) {
      // Cada prova vale 10, qualquer que seja o total dela.
      const shares = weighted.map((paper) => {
        const questions = inPaper(paper);
        const total = questions.reduce((sum, q) => sum + (q.points ?? 0), 0);
        const topicPoints = questions
          .filter((q) => q.topics.includes(topic.slug))
          .reduce((sum, q) => sum + (q.points ?? 0), 0);
        return (topicPoints / total) * 10;
      });
      weight = shares.reduce((sum, share) => sum + share, 0) / shares.length;
    }
    return { topic, papers: count, weight };
  });
  topics.sort((a, b) => b.papers - a.papers || (b.weight ?? 0) - (a.weight ?? 0));
  return {
    papers,
    excluded: data.papers.filter((paper) => paper.complementary),
    weightedPapers: weighted.length,
    topics,
  };
}

// "2019, 2022 e 2024".
export function listLabel(items: string[]): string {
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items.at(-1)}` : (items[0] ?? '');
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(value);
}

// --- Banco de questões ---

export function filterQuestions(
  data: ExamQuestions,
  topic: string | null,
  pattern: string | null,
): Question[] {
  return data.questions.filter(
    (q) => (!topic || q.topics.includes(topic)) && (!pattern || q.patterns.includes(pattern)),
  );
}

// --- Simulado ---

// Duração quando a prova não informa a dela.
export const fallbackMinutes = 110;

export type MockDuration = {
  minutes: number;
  source: 'paper' | 'suggested' | 'median' | 'fallback';
};

// A duração da própria prova; sem ela, a sugerida para os simulados da matéria; sem ela, a
// mediana das provas que informam (fora o material complementar); sem nenhuma, 110 min, como
// no site antigo. A pessoa ajusta antes de começar.
export function mockDuration(data: ExamQuestions, paper: Paper): MockDuration {
  if (paper.durationMin) return { minutes: paper.durationMin, source: 'paper' };
  if (data.mockDurationMin) return { minutes: data.mockDurationMin, source: 'suggested' };
  const known = countedPapers(data)
    .map((p) => p.durationMin)
    .filter((minutes): minutes is number => minutes !== null)
    .sort((a, b) => a - b);
  if (known.length > 0) return { minutes: known[Math.floor(known.length / 2)], source: 'median' };
  return { minutes: fallbackMinutes, source: 'fallback' };
}

// O simulado fica só no aparelho. Contar pelo horário de término não atrasa quando a tela fica
// em segundo plano (outra aba, o leitor de PDF, o celular bloqueado).
export type MockState = {
  paperId: string;
  minutes: number;
  // Rodando: o horário de término (ms). Pausado ou não começado: null.
  endsAt: number | null;
  // Tempo que falta quando está pausado ou não começado (ms).
  remainingMs: number;
  finished: boolean;
};

const mockKey = (slug: string, exam: Exam) => `fujas:mock:${slug}:${exam}`;

export async function readMock(slug: string, exam: Exam): Promise<MockState | null> {
  const saved = await readItem(mockKey(slug, exam));
  if (!saved) return null;
  try {
    return JSON.parse(saved) as MockState | null;
  } catch {
    return null;
  }
}

export async function writeMock(slug: string, exam: Exam, state: MockState | null): Promise<void> {
  await writeItem(mockKey(slug, exam), JSON.stringify(state));
}

export function newMock(paperId: string, minutes: number): MockState {
  return { paperId, minutes, endsAt: null, remainingMs: minutes * 60_000, finished: false };
}

export function remainingMs(state: MockState, now: number): number {
  return state.endsAt === null ? state.remainingMs : Math.max(0, state.endsAt - now);
}

export function startMock(state: MockState, now: number): MockState {
  return { ...state, endsAt: now + state.remainingMs };
}

export function pauseMock(state: MockState, now: number): MockState {
  return { ...state, endsAt: null, remainingMs: remainingMs(state, now) };
}

export function finishMock(state: MockState, now: number): MockState {
  return { ...state, endsAt: null, remainingMs: remainingMs(state, now), finished: true };
}

// "1:49:05" ou "45:00".
export function clockLabel(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}
