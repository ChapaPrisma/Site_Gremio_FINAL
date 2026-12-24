import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Catálogo do Fuja: matérias, e para cada P2 e P3 os materiais (provas por ano, blocos por
// assunto, questões avulsas e guia), cada um com o endereço do PDF no Storage. Vem das tabelas
// fuja_subjects e fuja_files, geradas por scripts/fujas/catalogo.mjs (docs/fujas.md).
// Busca tudo de uma vez (poucas dezenas de KB): uma visita guarda o catálogo inteiro no
// aparelho, para abrir qualquer matéria sem internet. Os PDFs só baixam quando a pessoa toca.

export type Exam = 'p2' | 'p3';
export type MaterialKind = 'exam' | 'block' | 'mock' | 'guide';
export type FileVersion = 'statement' | 'solution';

export type MaterialFile = {
  // Vazio nos guias, que têm um PDF só.
  version: FileVersion | null;
  url: string;
  sizeBytes: number;
};

// Um material: o enunciado e a resolução de uma prova, ou o guia.
export type Material = {
  kind: MaterialKind;
  title: string;
  note: string | null;
  files: MaterialFile[];
};

export type ExamMaterials = { exam: Exam; materials: Material[] };

export type FujaSubject = {
  slug: string;
  name: string;
  code: string;
  semester: number;
  // Engenharias que têm a matéria ("Elétrica e Computação"), como o site antigo mostrava.
  area: string;
  // Só as provas que têm material, P2 antes de P3.
  exams: ExamMaterials[];
  // Provas com questões analisadas (Raio-X, banco e simulado). Cópia antiga não tem.
  analyzed?: Exam[];
};

type Row = {
  slug: string;
  name: string;
  code: string;
  semester: number;
  area: string;
  fuja_files: {
    path: string;
    exam: Exam;
    kind: MaterialKind;
    title: string;
    version: FileVersion | null;
    note: string | null;
    size_bytes: number;
    position: number;
  }[];
  fuja_taxonomies?: { exam: Exam }[];
};

const cacheKey = 'fujas:catalog';

// Endereço público do PDF. Não faz pedido à rede: só monta a URL.
export function pdfUrl(path: string): string {
  return supabase.storage.from('fujas').getPublicUrl(path).data.publicUrl;
}

// Junta os PDFs de um mesmo material (mesma prova, tipo e título, em sequência na ordem do
// catálogo) e separa por prova.
export function groupSubject(row: Row): FujaSubject {
  const files = [...row.fuja_files].sort((a, b) => a.position - b.position);
  const exams: ExamMaterials[] = [];
  for (const exam of ['p2', 'p3'] as const) {
    const materials: Material[] = [];
    for (const file of files.filter((item) => item.exam === exam)) {
      const last = materials.at(-1);
      const entry = { version: file.version, url: pdfUrl(file.path), sizeBytes: file.size_bytes };
      if (last && last.kind === file.kind && last.title === file.title) last.files.push(entry);
      else materials.push({ kind: file.kind, title: file.title, note: file.note, files: [entry] });
    }
    if (materials.length > 0) exams.push({ exam, materials });
  }
  return {
    slug: row.slug,
    name: row.name,
    code: row.code,
    semester: row.semester,
    area: row.area,
    exams,
    analyzed: (['p2', 'p3'] as const).filter((exam) =>
      (row.fuja_taxonomies ?? []).some((item) => item.exam === exam),
    ),
  };
}

// Todas as matérias, na ordem de exibição, e guarda uma cópia no aparelho.
export async function fetchFujaSubjects(): Promise<FujaSubject[]> {
  const { data, error } = await supabase
    .from('fuja_subjects')
    .select(
      'slug, name, code, semester, area, fuja_files(path, exam, kind, title, version, note, size_bytes, position), fuja_taxonomies(exam)',
    )
    .order('position');

  if (error) throw error;

  // Matéria sem nenhum material (todas as provas removidas) não aparece.
  const subjects = (data as Row[]).map(groupSubject).filter((subject) => subject.exams.length > 0);
  await writeItem(cacheKey, JSON.stringify(subjects));
  return subjects;
}

export async function readCachedFujaSubjects(): Promise<FujaSubject[] | null> {
  const saved = await readItem(cacheKey);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as FujaSubject[];
  } catch {
    return null;
  }
}

export function findSubject(subjects: FujaSubject[], slug: string): FujaSubject | undefined {
  return subjects.find((subject) => subject.slug === slug);
}

// Matérias agrupadas por semestre, na ordem do catálogo.
export function bySemester(
  subjects: FujaSubject[],
): { semester: number; subjects: FujaSubject[] }[] {
  const groups: { semester: number; subjects: FujaSubject[] }[] = [];
  for (const subject of subjects) {
    const group = groups.find((item) => item.semester === subject.semester);
    if (group) group.subjects.push(subject);
    else groups.push({ semester: subject.semester, subjects: [subject] });
  }
  return groups.sort((a, b) => a.semester - b.semester);
}

// "P2 e P3", "P3".
export function examsLabel(subject: FujaSubject): string {
  return subject.exams.map((item) => item.exam.toUpperCase()).join(' e ');
}

// O que a matéria tem, em uma frase, para a descrição da página: "Provas anteriores resolvidas,
// blocos por assunto e guia da P3 de Cálculo II (MAT2454), para a P2 e a P3."
export function subjectSummary(subject: FujaSubject): string {
  const has = (kind: MaterialKind) =>
    subject.exams.filter((item) => item.materials.some((material) => material.kind === kind));
  const parts = [
    has('exam').length > 0 && 'provas anteriores resolvidas',
    has('block').length > 0 && 'blocos por assunto',
    has('mock').length > 0 && 'questões avulsas',
    has('guide').length > 0 &&
      `guia da ${has('guide')
        .map((item) => item.exam.toUpperCase())
        .join(' e da ')}`,
  ].filter((part): part is string => Boolean(part));
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} e ${parts.at(-1)}` : parts[0];
  const exams = subject.exams.map((item) => `a ${item.exam.toUpperCase()}`).join(' e ');
  return `${list.charAt(0).toUpperCase()}${list.slice(1)} de ${subject.name} (${subject.code}), para ${exams}.`;
}

// Tamanho do PDF, só quando passa de 1 MB ("2,6 MB"): avisa antes de baixar pelos dados
// móveis. Os menores não ganham rótulo, para a lista não ficar carregada de números.
export function largeFileSize(bytes: number): string | null {
  if (bytes < 1_000_000) return null;
  const mb = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(bytes / 1_000_000);
  return `${mb} MB`;
}
