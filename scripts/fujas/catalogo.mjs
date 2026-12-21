// Gera o SQL do catálogo do Fuja (public.fuja_subjects e public.fuja_files) a partir da pasta do
// material: uma linha por PDF, com o caminho no bucket `fujas`, o tipo, o título e o tamanho.
// O site e o app leem o catálogo do banco; material novo não exige atualizar o app.
//
// Uso: node scripts/fujas/catalogo.mjs <pasta do fuja> [<matéria>/<prova> ...] > catalogo.sql
//   <pasta do fuja>: a pasta com <matéria>/<p2|p3>/*.pdf (e o dados.json de cada uma).
//   Sem a lista, gera todas as pastas que achar. Com ela, só as indicadas.
//
// Para cada pasta gerada, o SQL apaga o que o catálogo tinha dela e insere de novo: um PDF
// removido ou renomeado na pasta sai do catálogo, e as outras matérias não mudam.
// Passo a passo para material novo: docs/fujas.md.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Matérias, na ordem em que aparecem na tela, com o semestre em que costumam ser cursadas
// (como o site antigo organizava). Matéria nova entra aqui.
const SUBJECTS = [
  ['algebra-linear-2', 'Álgebra Linear II', 'MAT3458', 2],
  ['calculo-2', 'Cálculo II', 'MAT2454', 2],
  ['fisica-2', 'Física II', '4323102', 2],
  ['mecanica-1', 'Mecânica I', 'PME3100', 2],
  ['algoritmos-ed', 'Algoritmos e Estruturas de Dados', 'PCS3110', 2],
  ['lab-poo', 'Laboratório de Programação Orientada a Objetos', 'PCS3111', 2],
  ['sistemas-digitais-1', 'Sistemas Digitais I', 'PCS3115', 2],
  ['materiais', 'Fundamentos de Ciência e Engenharia dos Materiais', 'PMT3100', 2],
  ['calculo-4', 'Cálculo IV', 'MAT2456', 4],
  ['estatistica', 'Estatística', 'PRO3200', 4],
  ['fisica-4', 'Física IV', '4323204', 4],
  ['circuitos-2', 'Circuitos Elétricos II', 'PSI3213', 4],
  ['eletromagnetismo', 'Eletromagnetismo', 'PTC3213', 4],
  ['sistemas-digitais-2', 'Sistemas Digitais II', 'PCS3225', 4],
  ['resistencia-materiais-1', 'Resistência dos Materiais I', 'PEF3201', 4],
  ['mecanica-fluidos-1', 'Mecânica dos Fluidos I', 'PME3230', 4],
];

const VERSIONS = { enunciado: 'statement', resolucao: 'solution' };
const KIND_ORDER = ['guide', 'exam', 'block', 'mock'];

// Nomes dos PDFs (docs/fujas.md): provas por ano, coletânea sem data, blocos, simulado e guia.
const PATTERNS = [
  [
    'exam',
    /^(?<id>(?<code>[0-9A-Z]+)-(?<year>\d{4})-(?<exam>P[23])(?<suffix>-[0-9A-Z]+)?)_(?<v>enunciado|resolucao)$/,
  ],
  ['exam', /^(?<id>(?<code>[0-9A-Z]+)-antigas-(?<exam>P[23]))_(?<v>enunciado|resolucao)$/],
  [
    'block',
    /^(?<code>[0-9A-Z]+)(-(?<exam>P[23]))?-bloco-(?<slug>[a-z0-9-]+)_(?<v>enunciado|resolucao)$/,
  ],
  ['mock', /^(?<code>[0-9A-Z]+)-(?<exam>P[23])-avulsas_(?<v>enunciado|resolucao)$/],
  ['guide', /^(?<code>[0-9A-Z]+)-(?<exam>P[23])-guia$/],
];

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const sql = (value) =>
  value === null || value === undefined
    ? 'null'
    : typeof value === 'number'
      ? String(value)
      : `'${String(value).replaceAll("'", "''")}'`;

function fail(message) {
  console.error(`erro: ${message}`);
  process.exit(1);
}

// "2022 reof" vira "2022 (reoferecimento)"; sem rótulo no dados.json, sai do nome do arquivo.
function examTitle(groups, prova) {
  if (prova?.rotulo) return capitalize(prova.rotulo.replace(/ reof$/, ' (reoferecimento)'));
  if (!groups.year) return 'Questões antigas';
  if (groups.suffix === '-REOF') return `${groups.year} (reoferecimento)`;
  return groups.suffix ? `${groups.year} (${groups.suffix.slice(1)})` : groups.year;
}

// Aviso sobre a prova, quando o material não é a prova inteira ou tem uma ressalva.
function examNote(prova) {
  const detail = prova?.tipo_det;
  if (!detail) return null;
  if (prova.tipo === 'parcial') return `Prova parcial: ${detail}.`;
  if (prova.tipo === 'reconstrucao') return `Reconstrução ${detail}.`;
  if (prova.complementar) return `Material complementar: ${detail}.`;
  return `${capitalize(detail)}.`;
}

function folderRows(root, slug, exam) {
  const dir = join(root, slug, exam);
  const dadosPath = join(dir, 'dados.json');
  const dados = existsSync(dadosPath) ? JSON.parse(readFileSync(dadosPath, 'utf8')) : {};
  const blocks = dados.taxonomia?.blocos ?? [];

  const rows = [];
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.pdf'))) {
    const base = name.slice(0, -'.pdf'.length);
    const match = PATTERNS.map(([kind, re]) => [kind, base.match(re)]).find(([, m]) => m);
    if (!match) fail(`${slug}/${exam}/${name}: nome fora do padrão de docs/fujas.md`);
    const [kind, { groups }] = match;
    if (groups.exam && groups.exam.toLowerCase() !== exam)
      fail(`${slug}/${exam}/${name}: o nome diz ${groups.exam}, mas está na pasta ${exam}`);

    let title;
    let note = null;
    let order = 0;
    if (kind === 'exam') {
      const prova = dados.provas?.find((p) => p.id === groups.id);
      title = examTitle(groups, prova);
      note = examNote(prova);
    } else if (kind === 'block') {
      const index = blocks.findIndex((b) => (b.slug ?? b.id) === groups.slug);
      if (index < 0) console.error(`aviso: ${slug}/${exam}/${name}: bloco sem nome no dados.json`);
      title = index < 0 ? capitalize(groups.slug.replaceAll('-', ' ')) : blocks[index].nome;
      order = index < 0 ? blocks.length : index;
    } else if (kind === 'mock') {
      title = 'Questões avulsas';
    } else {
      title = `Guia da ${exam.toUpperCase()}`;
    }

    rows.push({
      file: name,
      kind,
      title,
      version: groups.v ? VERSIONS[groups.v] : null,
      note,
      size: statSync(join(dir, name)).size,
      order,
    });
  }

  // Guia, provas (da mais recente para a mais antiga), blocos (na ordem do dados.json) e
  // simulado; em cada item, o enunciado antes da resolução.
  rows.sort(
    (a, b) =>
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      a.order - b.order ||
      (a.kind === 'exam' ? b.title.localeCompare(a.title, 'pt-BR', { numeric: true }) : 0) ||
      a.title.localeCompare(b.title, 'pt-BR') ||
      (a.version === 'statement' ? -1 : 1),
  );
  return rows;
}

const [root, ...only] = process.argv.slice(2);
if (!root || !existsSync(root))
  fail('uso: node scripts/fujas/catalogo.mjs <pasta do fuja> [<matéria>/<prova> ...]');

const folders = [];
for (const [slug] of SUBJECTS) {
  for (const exam of ['p2', 'p3']) {
    const key = `${slug}/${exam}`;
    if (only.length > 0 && !only.includes(key)) continue;
    if (existsSync(join(root, slug, exam))) folders.push({ slug, exam });
  }
}
for (const entry of readdirSync(root)) {
  if (statSync(join(root, entry)).isDirectory() && !SUBJECTS.some(([slug]) => slug === entry))
    fail(`a matéria ${entry} não está em SUBJECTS, no início de scripts/fujas/catalogo.mjs`);
}
for (const key of only) {
  if (!folders.some((f) => `${f.slug}/${f.exam}` === key)) fail(`pasta não encontrada: ${key}`);
}
if (folders.length === 0) fail(`nenhuma pasta <matéria>/<p2|p3> em ${root}`);

const out = [
  `-- Catálogo do Fuja, gerado por scripts/fujas/catalogo.mjs. Não edite à mão: rode o script de novo.`,
  `-- Pastas: ${folders.map((f) => `${f.slug}/${f.exam}`).join(', ')}.`,
  '',
];

const subjects = SUBJECTS.filter(([slug]) => folders.some((f) => f.slug === slug));
out.push(
  'insert into public.fuja_subjects (slug, name, code, semester, position) values',
  subjects
    .map(([slug, name, code, semester]) => {
      const position = SUBJECTS.findIndex(([s]) => s === slug) + 1;
      return `  (${[slug, name, code, semester, position].map(sql).join(', ')})`;
    })
    .join(',\n'),
  'on conflict (slug) do update set name = excluded.name, code = excluded.code,',
  '  semester = excluded.semester, position = excluded.position;',
  '',
);

let total = 0;
for (const { slug, exam } of folders) {
  const rows = folderRows(root, slug, exam);
  out.push(
    `delete from public.fuja_files where subject_slug = ${sql(slug)} and exam = ${sql(exam)};`,
  );
  if (rows.length > 0) {
    out.push(
      'insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)',
      `select ${sql(slug)}, ${sql(exam)}, ${sql(`${slug}/${exam}/`)} || file, kind, title, version, note, size_bytes, position`,
      'from (values',
      rows
        .map(
          (row, index) =>
            `  (${[row.file, row.kind, row.title, row.version, row.note, row.size, index + 1].map(sql).join(', ')})`,
        )
        .join(',\n'),
      ') as files (file, kind, title, version, note, size_bytes, position);',
    );
  }
  out.push('');
  total += rows.length;
}

process.stdout.write(out.join('\n'));
console.error(`${total} PDFs em ${folders.length} pastas.`);
