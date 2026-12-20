// Gera os Markdowns que repetem questões já convertidas: os enunciados de cada prova, os blocos de
// conteúdo e o simulado (avulsas). A fonte são os Markdowns de resolução das provas por ano
// (<id>_resolucao.md), escritos e conferidos à mão; a ordem dos blocos vem de dados.json.
// Os marcadores de página saem do PDF de cada arquivo gerado. Depois, rode o conferir.mjs.
//
// Uso: node scripts/fujas/derivar.mjs fujas/<materia>/<p2|p3> [...]
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  frontMatter,
  locatePages,
  parseMarkdown,
  pdfPages,
  readText,
} from "./lib.mjs";

const SECTION_START = /^<!-- página \d+ -->\n## /m;

/** Quebra o corpo de um Markdown de resolução em introdução, questões e origem. */
function splitBody(body) {
  const clean = body.replace(/\n{3,}/g, "\n\n");
  const parts = clean.split(/(?=^<!-- página \d+ -->\n## )|(?=^## Origem$)/m);
  const intro = parts.shift();
  const questions = [];
  let origin = "";
  for (const part of parts) {
    if (part.startsWith("## Origem")) {
      origin = part.trim();
      continue;
    }
    const id = part.match(/<!-- questao: ([^ ]+) -->/)?.[1];
    if (!id)
      throw new Error(`seção sem marcador de questão: ${part.slice(0, 60)}`);
    const heading = part.match(/^## (.*)$/m)[1];
    const points = heading.match(/· ([\d,]+ pontos?)$/)?.[1] ?? null;
    const topics = part.match(/^\*\*Tópicos:\*\* .*$/m)?.[0] ?? null;
    const statement = part
      .match(/^### Enunciado\n([\s\S]*?)(?=^### Resolução|$(?![\s\S]))/m)[1]
      .trim();
    const solution = part.match(/^### Resolução[\s\S]*$/m)?.[0].trim() ?? null;
    questions.push({ id, points, topics, statement, solution });
  }
  return { intro: intro.replace(/^# .*\n/m, "").trim(), questions, origin };
}

/** Monta um arquivo: cabeçalho, título, avisos, questões (com marcador de página) e origem. */
function render({
  meta,
  title,
  notices,
  intro,
  questions,
  origin,
  version,
  label,
  pdfPath,
}) {
  const sections = questions.map((q, i) => {
    const points = q.points ? ` · ${q.points}` : "";
    const heading = label
      ? `${label(q, i)}${points}`
      : `Questão ${i + 1}${points}`;
    const lines = [`## ${heading}`, "", `<!-- questao: ${q.id} -->`, ""];
    if (label === undefined && q.origin)
      lines.push(`**Origem:** ${q.origin}`, "");
    if (version === "resolucao" && q.topics) lines.push(q.topics, "");
    lines.push("### Enunciado", "", q.statement, "");
    if (version === "resolucao") lines.push(q.solution, "");
    return { text: lines.join("\n"), probe: q.statement };
  });
  const pages = locatePages(
    sections.map((s) => s.probe),
    pdfPath,
  );
  const body = [
    frontMatter({ ...meta, questoes: questions.map((q) => q.id) }),
    `# ${title}`,
    "",
    ...notices.flatMap((n) => [n, ""]),
    intro,
    "",
    ...sections.flatMap((s, i) => [`<!-- página ${pages[i]} -->`, s.text]),
    origin,
    "",
  ];
  return body.join("\n").replace(/\n{3,}/g, "\n\n");
}

const TRAIN =
  "> Versão para treinar: faça a prova no tempo real e só depois abra a versão com resolução.";
const REVIEW =
  "> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.";

function deriveFolder(folder) {
  const dados = JSON.parse(readText(join(folder, "dados.json")));
  const sources = new Map(); // id da questão → questão
  const exams = [];
  for (const name of readdirSync(folder)
    .filter((n) => /-\d{4}-P\d[^_]*_resolucao\.md$/.test(n))
    .sort()) {
    const { meta, body } = parseMarkdown(readText(join(folder, name)));
    const parsed = splitBody(body);
    exams.push({ name, meta, ...parsed });
    for (const q of parsed.questions)
      sources.set(q.id, { ...q, inReview: meta.em_revisao });
  }
  const written = [];
  const write = (file, text) => {
    writeFileSync(join(folder, file), text);
    written.push(file);
  };
  const base = (exam) => ({
    materia: exam.meta.materia,
    codigo: exam.meta.codigo,
    prova: exam.meta.prova,
  });
  const anyExam = exams[0];
  if (!anyExam)
    throw new Error(`nenhuma resolução de prova por ano em ${folder}`);
  const { materia, codigo, prova } = base(anyExam);

  // 1. Enunciado de cada prova por ano.
  for (const exam of exams) {
    const arquivo = exam.name.replace("_resolucao.md", "_enunciado");
    if (!existsSync(join(folder, `${arquivo}.pdf`))) continue;
    const intro = exam.intro
      .replace(/^> \*\*Resolução em revisão\.\*\*.*\n*/m, "")
      .trim();
    write(
      `${arquivo}.md`,
      render({
        meta: {
          arquivo,
          pdf: `${arquivo}.pdf`,
          ...base(exam),
          conjunto: "prova",
          versao: "enunciado",
          ano: exam.meta.ano,
        },
        title: `${materia} · ${codigo} · ${prova} ${exam.meta.ano} · Enunciado`,
        notices: [TRAIN],
        intro,
        questions: exam.questions,
        origin: exam.origin,
        version: "enunciado",
        pdfPath: join(folder, `${arquivo}.pdf`),
      }),
    );
  }

  // Rótulo de origem de uma questão, como aparece nos blocos e no simulado: "P3 2024 · questão 2".
  const provaInfo = new Map((dados.provas ?? []).map((p) => [p.id, p]));
  const originOf = (id) => {
    const examId = id.replace(/-Q\d+$/, "");
    const n = Number(id.match(/-Q(\d+)$/)[1]);
    const p = provaInfo.get(examId);
    const rotulo = p
      ? `${p.prova} ${p.rotulo}${p.complementar ? " (complementar)" : ""}`
      : examId;
    return `${rotulo} · questão ${n}`;
  };
  const pick = (ids) =>
    ids.map((id) => {
      const q = sources.get(id);
      if (!q)
        throw new Error(
          `a questão ${id} não está em nenhuma resolução por ano`,
        );
      return { ...q, origin: originOf(id) };
    });

  // Texto corrido de um PDF, para tirar dele o que o dados.json não traz (introdução, composição).
  const pdfText = (file) => pdfPages(join(folder, file)).join("\n");
  const paragraphFrom = (text, start) => {
    const i = text.indexOf(start);
    if (i < 0) return null;
    // Vai até a primeira linha em branco ou o primeiro título de questão ("1 Questão 1").
    return text
      .slice(i)
      .split(/\n\s*\n|\n(?=\d+ Questão \d+\n)/)[0]
      .replace(/\s*\n\s*/g, " ")
      .trim();
  };
  // Os blocos da P2 mostram o código da questão ("MAT2454-2022-P2-Q3"); os da P3, "P3 2024 · questão 2".
  const idPattern = new RegExp(`${codigo}-\\d{4}-P\\d[^\\s]*?-Q\\d+`, "g");
  const labelFor = (text) =>
    idPattern.test(text) ? (q) => q.id : (q) => q.origin;

  // 2. Blocos de conteúdo.
  for (const bloco of dados.blocos ?? dados.taxonomia?.blocos ?? []) {
    const fileId = bloco.questoes ? bloco.id : `${codigo}-bloco-${bloco.slug}`;
    for (const version of ["enunciado", "resolucao"]) {
      const arquivo = `${fileId}_${version}`;
      if (!existsSync(join(folder, `${arquivo}.pdf`))) continue;
      const text = pdfText(`${arquivo}.pdf`);
      const ids = bloco.questoes ?? [...new Set(text.match(idPattern))];
      const originLabel = labelFor(text);
      const questions = pick(ids).map((q) => ({
        ...q,
        origin: originLabel(q),
      }));
      const inReview = questions.some((q) => q.inReview);
      const intro = paragraphFrom(text, "Bloco de conteúdo:");
      write(
        `${arquivo}.md`,
        render({
          meta: {
            arquivo,
            pdf: `${arquivo}.pdf`,
            materia,
            codigo,
            prova,
            conjunto: "bloco",
            versao: version,
            em_revisao: version === "resolucao" ? inReview : undefined,
          },
          title: `${materia} · ${codigo} · ${prova} · Bloco · ${bloco.nome} · ${version === "resolucao" ? "Resolução" : "Enunciado"}`,
          notices: [
            version === "resolucao" ? (inReview ? REVIEW : null) : TRAIN,
          ].filter(Boolean),
          intro,
          questions,
          origin: anyExam.origin,
          version,
          pdfPath: join(folder, `${arquivo}.pdf`),
        }),
      );
    }
  }

  // 3. Simulado (questões avulsas): todas as questões das provas por ano, na ordem de dados.json.
  const avulsasId = `${codigo}-${prova}-avulsas`;
  const ids = (dados.provas ?? [])
    .flatMap((p) => p.questoes.map((q) => q.id))
    .filter((id) => sources.has(id));
  if (ids.length) {
    const questions = pick(ids);
    const inReview = questions.some((q) => q.inReview);
    for (const version of ["enunciado", "resolucao"]) {
      const arquivo = `${avulsasId}_${version}`;
      if (!existsSync(join(folder, `${arquivo}.pdf`))) continue;
      write(
        `${arquivo}.md`,
        render({
          meta: {
            arquivo,
            pdf: `${arquivo}.pdf`,
            materia,
            codigo,
            prova,
            conjunto: "avulsas",
            versao: version,
            em_revisao: version === "resolucao" ? inReview : undefined,
          },
          title: `${materia} · ${codigo} · ${prova} · Simulado · ${version === "resolucao" ? "Resolução" : "Enunciado"}`,
          notices: [
            version === "resolucao" ? (inReview ? REVIEW : null) : TRAIN,
          ].filter(Boolean),
          intro:
            "Questões avulsas para o simulado. Cada questão começa numa página nova.",
          questions,
          origin: anyExam.origin,
          version,
          label: (q) => q.origin,
          pdfPath: join(folder, `${arquivo}.pdf`),
        }),
      );
    }
  }
  return written;
}

for (const folder of process.argv.slice(2)) {
  const written = deriveFolder(folder);
  console.log(
    `${folder}: ${written.length} arquivo(s) gerado(s)\n  ${written.join("\n  ")}`,
  );
}
