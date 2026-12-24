// Gera o SQL do catálogo do Fuja (public.fuja_subjects e public.fuja_files) a partir da pasta do
// material: uma linha por PDF, com o caminho no bucket `fujas`, o tipo, o título e o tamanho.
// O site e o app leem o catálogo do banco; material novo não exige atualizar o app.
//
// Uso: node scripts/fujas/catalogo.mjs <pasta do fuja> [<matéria>/<prova> ...] > catalogo.sql
//   <pasta do fuja>: a pasta local do material, com <matéria>/<p2|p3>/*.pdf e o dados.json de
//   cada uma. Os dados.json não estão no git (só os do piloto): sem essa pasta, não se gera o
//   catálogo. Sem a lista, gera todas as pastas que achar. Com ela, só as indicadas.
//
// Para cada pasta gerada, o SQL apaga o que o catálogo tinha dela e insere de novo: um PDF
// removido ou renomeado na pasta sai do catálogo, e as outras matérias não mudam. Uma pasta
// pedida que não existe mais só tem o apagar: assim uma prova removida sai do catálogo.
// Falta de dados.json ou de nome de bloco é erro: o SQL trocaria os nomes e as ressalvas que
// estão no banco por nomes tirados do arquivo.
// Passo a passo para material novo: docs/fujas.md.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Matérias, na ordem em que aparecem na tela, com o semestre em que costumam ser cursadas e as
// engenharias que as têm (como o site antigo organizava; ainda não conferido). Matéria nova
// entra aqui.
const COMMON = 'Comum a quase todas as engenharias';
const ELECTRICAL = 'Elétrica e Computação';
const SUBJECTS = [
  ['algebra-linear-2', 'Álgebra Linear II', 'MAT3458', 2, COMMON],
  ['calculo-2', 'Cálculo II', 'MAT2454', 2, COMMON],
  ['fisica-2', 'Física II', '4323102', 2, COMMON],
  ['mecanica-1', 'Mecânica I', 'PME3100', 2, COMMON],
  ['algoritmos-ed', 'Algoritmos e Estruturas de Dados', 'PCS3110', 2, ELECTRICAL],
  ['lab-poo', 'Laboratório de Programação Orientada a Objetos', 'PCS3111', 2, ELECTRICAL],
  ['sistemas-digitais-1', 'Sistemas Digitais I', 'PCS3115', 2, ELECTRICAL],
  [
    'materiais',
    'Fundamentos de Ciência e Engenharia dos Materiais',
    'PMT3100',
    2,
    'Materiais, Metalúrgica, Química, Minas e Petróleo',
  ],
  ['calculo-4', 'Cálculo IV', 'MAT2456', 4, COMMON],
  ['estatistica', 'Estatística', 'PRO3200', 4, COMMON],
  ['fisica-4', 'Física IV', '4323204', 4, COMMON],
  ['circuitos-2', 'Circuitos Elétricos II', 'PSI3213', 4, ELECTRICAL],
  ['eletromagnetismo', 'Eletromagnetismo', 'PTC3213', 4, ELECTRICAL],
  ['sistemas-digitais-2', 'Sistemas Digitais II', 'PCS3225', 4, ELECTRICAL],
  ['resistencia-materiais-1', 'Resistência dos Materiais I', 'PEF3201', 4, 'Civil e Ambiental'],
  [
    'mecanica-fluidos-1',
    'Mecânica dos Fluidos I',
    'PME3230',
    4,
    'Mecânica, Mecatrônica, Naval e Produção',
  ],
];

// Pastas que vieram do site antigo sem dados.json: só provas por ano, sem blocos nem ressalvas.
// Qualquer outra pasta sem dados.json é erro.
const WITHOUT_DADOS = ['calculo-4/p2', 'estatistica/p2'];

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
  if (!existsSync(dadosPath) && !WITHOUT_DADOS.includes(`${slug}/${exam}`))
    fail(`${slug}/${exam}: falta o dados.json (ele só existe na pasta local do material)`);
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
      if (dados.provas && !prova)
        fail(`${slug}/${exam}/${name}: prova ${groups.id} fora do dados.json`);
      title = examTitle(groups, prova);
      note = examNote(prova);
    } else if (kind === 'block') {
      const index = blocks.findIndex((b) => (b.slug ?? b.id) === groups.slug);
      if (index < 0)
        fail(`${slug}/${exam}/${name}: bloco sem nome em taxonomia.blocos do dados.json`);
      title = blocks[index].nome;
      order = index;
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
    if (existsSync(join(root, slug, exam))) folders.push({ slug, exam, removed: false });
    // Pedida, mas sem pasta: a prova saiu do Fuja, e o SQL só apaga o que o catálogo tinha.
    else if (only.includes(key)) folders.push({ slug, exam, removed: true });
  }
}
for (const entry of readdirSync(root)) {
  if (statSync(join(root, entry)).isDirectory() && !SUBJECTS.some(([slug]) => slug === entry))
    fail(`a matéria ${entry} não está em SUBJECTS, no início de scripts/fujas/catalogo.mjs`);
}
for (const key of only) {
  if (!folders.some((f) => `${f.slug}/${f.exam}` === key))
    fail(`${key} não é <matéria>/<p2|p3> de uma matéria de SUBJECTS`);
}
for (const f of folders.filter((item) => item.removed))
  console.error(`aviso: ${f.slug}/${f.exam} não existe na pasta; o SQL só apaga o que havia dela`);
if (folders.length === 0) fail(`nenhuma pasta <matéria>/<p2|p3> em ${root}`);

const out = [
  `-- Catálogo do Fuja, gerado por scripts/fujas/catalogo.mjs. Não edite à mão: rode o script de novo.`,
  `-- Pastas: ${folders.map((f) => `${f.slug}/${f.exam}`).join(', ')}.`,
  '',
];

// Matéria sem nenhuma pasta continua em fuja_subjects, mas sem material não aparece na tela.
const subjects = SUBJECTS.filter(([slug]) => folders.some((f) => f.slug === slug && !f.removed));
if (subjects.length > 0)
  out.push(
    'insert into public.fuja_subjects (slug, name, code, semester, area, position) values',
    subjects
      .map(([slug, name, code, semester, area]) => {
        const position = SUBJECTS.findIndex(([s]) => s === slug) + 1;
        return `  (${[slug, name, code, semester, area, position].map(sql).join(', ')})`;
      })
      .join(',\n'),
    'on conflict (slug) do update set name = excluded.name, code = excluded.code,',
    '  semester = excluded.semester, area = excluded.area, position = excluded.position;',
    '',
  );

let total = 0;
for (const { slug, exam, removed } of folders) {
  const rows = removed ? [] : folderRows(root, slug, exam);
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
