// Gera o SQL das questões do Fuja (tópicos, padrões, provas e questões de cada matéria e prova)
// a partir dos dados.json da pasta do material. É a base do Raio-X, do banco de questões e do
// simulado da tela de cada prova (docs/fujas.md).
//
// Uso: node scripts/fujas/questoes.mjs <pasta do fuja> [<matéria>/<prova> ...] > questoes.sql
//   <pasta do fuja>: a mesma pasta local do catalogo.mjs, com <matéria>/<p2|p3>/dados.json e os
//   PDFs. Sem a lista, gera todas as pastas que têm dados.json. Com ela, só as indicadas.
//
// Para cada pasta, o SQL apaga o que havia dela (fuja_taxonomies, e o resto vai junto em
// cascata) e insere de novo. Uma pasta pedida que não existe mais só tem o apagar.
// Lê só os campos que a tela usa. Ficam de fora, de propósito: nomes de professores e de quem
// transcreveu (professor, transcricao, resolucao, revisao, materiais_base, topicos[].material),
// as notas internas de andamento (o texto de status) e o gabarito.
// Dado faltando é erro: a tela mostraria uma questão sem página, sem tópico ou sem padrão.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Pastas que vieram do site antigo sem dados.json: não têm questões, só os PDFs do catálogo.
const WITHOUT_DADOS = ['calculo-4/p2', 'estatistica/p2'];

const sql = (value) => {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  // Listas de slugs e códigos (só letras, algarismos e hífen): literal de array do Postgres.
  if (Array.isArray(value)) return `'{${value.join(',')}}'`;
  return `'${String(value).replaceAll("'", "''")}'`;
};

function fail(message) {
  console.error(`erro: ${message}`);
  process.exit(1);
}

const text = (where, value) => {
  if (typeof value !== 'string' || value.trim() === '') fail(`${where}: falta o texto`);
  return value.trim();
};
const page = (where, value) => {
  if (!Number.isInteger(value) || value < 1)
    fail(`${where}: falta a página (inteiro a partir de 1)`);
  return value;
};

function folderRows(root, slug, exam) {
  const dir = join(root, slug, exam);
  const where = `${slug}/${exam}`;
  const dados = JSON.parse(readFileSync(join(dir, 'dados.json'), 'utf8'));
  const tax = dados.taxonomia ?? fail(`${where}: falta taxonomia no dados.json`);

  const topics = (tax.topicos ?? []).map((t, i) => ({
    slug: text(`${where} tópico ${i + 1} (slug)`, t.slug),
    name: text(`${where} tópico ${t.slug} (nome)`, t.nome),
    group: text(`${where} tópico ${t.slug} (grupo)`, t.grupo),
  }));
  const patterns = (tax.padroes ?? []).map((p, i) => ({
    code: text(`${where} padrão ${i + 1} (id)`, p.id),
    name: text(`${where} padrão ${p.id} (nome)`, p.nome),
    recognize: text(`${where} padrão ${p.id} (reconhecer)`, p.reconhecer),
    method: text(`${where} padrão ${p.id} (metodo)`, p.metodo),
  }));
  if (topics.length === 0) fail(`${where}: taxonomia sem tópicos`);
  if (patterns.length === 0) fail(`${where}: taxonomia sem padrões`);
  for (const [label, list, key] of [
    ['tópico', topics, 'slug'],
    ['padrão', patterns, 'code'],
  ]) {
    const seen = new Set();
    for (const item of list) {
      if (seen.has(item[key])) fail(`${where}: ${label} ${item[key]} repetido`);
      seen.add(item[key]);
    }
  }
  for (const value of [...topics.map((t) => t.slug), ...patterns.map((p) => p.code)])
    if (!/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/.test(value))
      fail(`${where}: ${value} não é um slug ou código válido (letras, algarismos e hífen)`);
  const topicSlugs = new Set(topics.map((t) => t.slug));
  const patternCodes = new Set(patterns.map((p) => p.code));

  // Só a marca de proposta vai para o banco; o texto do status é nota interna.
  if (typeof tax.status !== 'string') fail(`${where}: falta taxonomia.status`);
  const summary = (tax.nota_organizacao ?? tax.escopo ?? '').trim();
  // Duração sugerida para o simulado da matéria (só algumas P2 têm), usada quando a prova não
  // informa a dela.
  const mockDuration = dados.simulado?.duracao ?? null;
  if (mockDuration !== null && !(Number.isInteger(mockDuration) && mockDuration > 0))
    fail(`${where}: simulado.duracao inválida`);
  const taxonomy = {
    mockDuration,
    draft: tax.status.startsWith('proposta'),
    summary: summary === '' ? null : /[.!?]$/.test(summary) ? summary : `${summary}.`,
  };

  const provas = dados.provas ?? [];
  if (provas.length === 0) fail(`${where}: dados.json sem provas`);
  const papers = [];
  const questions = [];
  const questionIds = new Set();
  for (const prova of provas) {
    const id = text(`${where} prova (id)`, prova.id);
    const pw = `${where} ${id}`;
    const files = ['enunciado', 'resolucao'].map((v) => `${id}_${v}.pdf`);
    for (const file of files)
      if (!existsSync(join(dir, file))) fail(`${pw}: falta o PDF ${file} na pasta`);
    // A coletânea de questões antigas não tem data (no dados.json, ano 0).
    const year = id.includes('-antigas-') ? null : prova.ano;
    if (year !== null && !(Number.isInteger(year) && year >= 1900))
      fail(`${pw}: falta o ano da prova`);
    const duration = prova.duracao_min ?? null;
    if (duration !== null && !(Number.isInteger(duration) && duration > 0))
      fail(`${pw}: duracao_min inválida`);
    papers.push({
      id,
      year,
      duration,
      complementary: prova.complementar === true,
      statement: `${slug}/${exam}/${files[0]}`,
      solution: `${slug}/${exam}/${files[1]}`,
    });

    const numbers = new Set();
    for (const q of prova.questoes ?? []) {
      const qid = text(`${pw} questão (id)`, q.id);
      const qw = `${where} ${qid}`;
      if (questionIds.has(qid)) fail(`${qw}: id repetido`);
      questionIds.add(qid);
      if (!Number.isInteger(q.n) || q.n < 1) fail(`${qw}: falta o número da questão`);
      if (numbers.has(q.n)) fail(`${qw}: número ${q.n} repetido na prova`);
      numbers.add(q.n);
      // O valor pode faltar na fonte (null: a prova não informa), mas o campo tem de existir.
      if (!('pontos' in q)) fail(`${qw}: falta o campo pontos (use null se a prova não informa)`);
      if (q.pontos !== null && !(typeof q.pontos === 'number' && q.pontos > 0))
        fail(`${qw}: pontos inválido`);
      if (!Array.isArray(q.topicos) || q.topicos.length === 0) fail(`${qw}: sem tópicos`);
      for (const t of q.topicos)
        if (!topicSlugs.has(t)) fail(`${qw}: tópico ${t} fora da taxonomia`);
      const qPatterns = [text(`${qw} (padrao)`, q.padrao), ...(q.padroes_secundarios ?? [])];
      for (const p of qPatterns)
        if (!patternCodes.has(p)) fail(`${qw}: padrão ${p} fora da taxonomia`);
      questions.push({
        id: qid,
        paper: id,
        number: q.n,
        points: q.pontos,
        summary: text(`${qw} (resumo)`, q.resumo),
        topics: q.topicos,
        patterns: [...new Set(qPatterns)],
        statementPage: page(`${qw} pagina_enunciado`, q.pagina_enunciado),
        solutionPage: page(`${qw} pagina_resolucao`, q.pagina_resolucao),
        voided: q.anulada === true,
      });
    }
    if (numbers.size === 0) fail(`${pw}: prova sem questões`);
  }
  // Da prova mais recente para a mais antiga, como no catálogo; sem ano (questões antigas) no fim.
  papers.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.id.localeCompare(a.id));
  questions.sort(
    (a, b) =>
      papers.findIndex((p) => p.id === a.paper) - papers.findIndex((p) => p.id === b.paper) ||
      a.number - b.number,
  );
  return { taxonomy, topics, patterns, papers, questions };
}

const [root, ...only] = process.argv.slice(2);
if (!root || !existsSync(root))
  fail('uso: node scripts/fujas/questoes.mjs <pasta do fuja> [<matéria>/<prova> ...]');

const folders = [];
for (const slug of readdirSync(root).sort()) {
  if (!statSync(join(root, slug)).isDirectory()) continue;
  for (const exam of ['p2', 'p3']) {
    const key = `${slug}/${exam}`;
    if (only.length > 0 && !only.includes(key)) continue;
    if (!existsSync(join(root, slug, exam))) continue;
    if (existsSync(join(root, slug, exam, 'dados.json')))
      folders.push({ slug, exam, removed: false });
    else if (!WITHOUT_DADOS.includes(key))
      fail(`${key}: falta o dados.json (ele só existe na pasta local do material)`);
  }
}
for (const key of only) {
  if (folders.some((f) => `${f.slug}/${f.exam}` === key)) continue;
  const match = key.match(/^([a-z0-9-]+)\/(p2|p3)$/);
  if (!match) fail(`${key} não é <matéria>/<p2|p3>`);
  if (existsSync(join(root, key))) fail(`${key} não tem dados.json`);
  // Pedida, mas sem pasta: a prova saiu do Fuja, e o SQL só apaga o que havia dela.
  console.error(`aviso: ${key} não existe na pasta; o SQL só apaga o que havia dela`);
  folders.push({ slug: match[1], exam: match[2], removed: true });
}
if (folders.length === 0) fail(`nenhuma pasta <matéria>/<p2|p3> com dados.json em ${root}`);

const out = [
  `-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.`,
  `-- Pastas: ${folders.map((f) => `${f.slug}/${f.exam}`).join(', ')}.`,
  '',
];
const values = (rows) => rows.map((row) => `  (${row.map(sql).join(', ')})`).join(',\n');

let total = 0;
for (const { slug, exam, removed } of folders) {
  out.push(
    `delete from public.fuja_taxonomies where subject_slug = ${sql(slug)} and exam = ${sql(exam)};`,
  );
  if (removed) {
    out.push('');
    continue;
  }
  const { taxonomy, topics, patterns, papers, questions } = folderRows(root, slug, exam);
  // Tópicos, padrões e provas repetem a matéria e a prova: vão uma vez só, no select.
  const head = `select ${sql(slug)}, ${sql(exam)},`;
  out.push(
    'insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values',
    `${values([[slug, exam, taxonomy.draft, taxonomy.summary, taxonomy.mockDuration]])};`,
    'insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)',
    `${head} slug, name, group_name, position from (values`,
    values(topics.map((t, i) => [t.slug, t.name, t.group, i + 1])),
    ') as t (slug, name, group_name, position);',
    'insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)',
    `${head} code, name, recognize, method, position from (values`,
    values(patterns.map((p, i) => [p.code, p.name, p.recognize, p.method, i + 1])),
    ') as p (code, name, recognize, method, position);',
    'insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)',
    // Coluna toda vazia (sem ano ou sem duração) chegaria como texto: o cast resolve.
    `select id, ${sql(slug)}, ${sql(exam)}, year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values`,
    values(
      papers.map((p, i) => [
        p.id,
        p.year,
        p.duration,
        p.complementary,
        p.statement,
        p.solution,
        i + 1,
      ]),
    ),
    ') as p (id, year, duration_min, complementary, statement_path, solution_path, position);',
    'insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values',
    `${values(
      questions.map((q) => [
        q.id,
        q.paper,
        q.number,
        q.points,
        q.summary,
        q.topics,
        q.patterns,
        q.statementPage,
        q.solutionPage,
        q.voided,
      ]),
    )};`,
    '',
  );
  total += questions.length;
}

process.stdout.write(out.join('\n'));
console.error(`${total} questões em ${folders.length} pastas.`);
