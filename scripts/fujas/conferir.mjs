// Confere os arquivos do Fuja: cada PDF tem o seu Markdown (e vice-versa), o Markdown segue o padrão
// de docs/fujas.md e diz o mesmo que o PDF, letra por letra e número por número.
//
// Uso: node scripts/fujas/conferir.mjs [pasta ou arquivo .md ...]   (padrão: fujas/)
// Precisa do pdftotext (poppler) no PATH e dos PDFs na pasta, ao lado de cada .md.
import { existsSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import {
  charCounts,
  cleanPdfText,
  diffCounts,
  markdownToText,
  parseMarkdown,
  pdfPages,
  readText,
  wordCounts,
} from "./lib.mjs";

const REQUIRED = [
  "arquivo",
  "pdf",
  "materia",
  "codigo",
  "prova",
  "conjunto",
  "versao",
];
const CONJUNTOS = ["prova", "bloco", "avulsas", "guia", "antigas"];
const VERSOES = ["enunciado", "resolucao", "guia"];

function listFiles(targets) {
  const out = [];
  for (const t of targets) {
    if (statSync(t).isDirectory()) {
      for (const name of readdirSync(t))
        out.push(...listFiles([join(t, name)]));
    } else if (t.endsWith(".md") || t.endsWith(".pdf")) out.push(t);
  }
  return out;
}

function checkStructure(meta, body) {
  const problems = [];
  for (const k of REQUIRED)
    if (meta[k] === undefined || meta[k] === "")
      problems.push(`cabeçalho sem "${k}"`);
  if (meta.conjunto && !CONJUNTOS.includes(meta.conjunto))
    problems.push(`conjunto inválido: ${meta.conjunto}`);
  if (meta.versao && !VERSOES.includes(meta.versao))
    problems.push(`versão inválida: ${meta.versao}`);
  const headings = [...body.matchAll(/^## (.*)$/gm)];
  const markers = [...body.matchAll(/<!-- questao: ([^ ]+) -->/g)].map(
    (m) => m[1],
  );
  // Em prova, bloco e simulado, toda seção de nível 2 (menos "Origem") é uma questão com marcador.
  const sections = headings.filter((h) => h[1] !== "Origem");
  if (meta.versao !== "guia" && sections.length !== markers.length)
    problems.push(
      `${sections.length} seções e ${markers.length} marcadores <!-- questao -->`,
    );
  if (Array.isArray(meta.questoes) && meta.questoes.join() !== markers.join())
    problems.push('a lista "questoes" do cabeçalho não bate com os marcadores');
  // Todo título de nível 2 (menos "Origem") vem logo depois de um marcador de página, em ordem.
  let last = 0;
  for (const h of headings) {
    if (h[1] === "Origem") continue;
    const before = body.slice(0, h.index).trimEnd();
    const page = before.match(/<!-- página (\d+) -->$/);
    if (!page) problems.push(`falta <!-- página N --> antes de "## ${h[1]}"`);
    else if (Number(page[1]) < last)
      problems.push(`página fora de ordem antes de "## ${h[1]}"`);
    else last = Number(page[1]);
  }
  if (
    meta.versao !== "guia" &&
    !/^## Origem$/m.test(body) &&
    meta.prova === "P3"
  )
    problems.push('falta a seção "## Origem"');
  if (meta.versao === "enunciado" && /^### Resolução/m.test(body))
    problems.push("enunciado com resolução");
  return problems;
}

function comparePdf(mdPath, meta, body) {
  const pdfPath = join(dirname(mdPath), meta.pdf);
  if (!existsSync(pdfPath))
    return [`PDF ${meta.pdf} não está na pasta (não dá para comparar)`];
  const pdfText = cleanPdfText(pdfPages(pdfPath), {
    firstPageTitle: meta.materia,
    codigo: String(meta.codigo),
  });
  const mdText = markdownToText(body);
  const chars = diffCounts(charCounts(pdfText), charCounts(mdText));
  if (!chars.onlyA.length && !chars.onlyB.length) return [];
  const words = diffCounts(wordCounts(pdfText), wordCounts(mdText));
  const fmt = (list) =>
    list
      .sort((x, y) => y[1] - x[1])
      .map(([k, n]) => (n > 1 ? `${k}×${n}` : k))
      .join(" ");
  const problems = [];
  if (chars.onlyA.length)
    problems.push(`  caracteres só no PDF: ${fmt(chars.onlyA)}`);
  if (chars.onlyB.length)
    problems.push(`  caracteres só no Markdown: ${fmt(chars.onlyB)}`);
  if (words.onlyA.length)
    problems.push(`  palavras só no PDF: ${fmt(words.onlyA)}`);
  if (words.onlyB.length)
    problems.push(`  palavras só no Markdown: ${fmt(words.onlyB)}`);
  return ["o texto não bate com o PDF:", ...problems];
}

const targets = process.argv.slice(2);
const files = listFiles(targets.length ? targets : ["fujas"]);
let failures = 0;
const mds = new Set(files.filter((f) => f.endsWith(".md")));
for (const pdf of files.filter((f) => f.endsWith(".pdf"))) {
  const md = pdf.replace(/\.pdf$/, ".md");
  if (!mds.has(md) && !existsSync(md)) {
    console.log(`✗ ${pdf}\n    falta o Markdown ${basename(md)}`);
    failures++;
  }
}
for (const md of [...mds].sort()) {
  let problems;
  try {
    const { meta, body } = parseMarkdown(readText(md));
    if (meta.arquivo !== basename(md, ".md"))
      throw new Error(`"arquivo" (${meta.arquivo}) difere do nome do arquivo`);
    problems = [...checkStructure(meta, body), ...comparePdf(md, meta, body)];
  } catch (e) {
    problems = [e.message];
  }
  if (problems.length) {
    failures++;
    console.log(`✗ ${md}\n    ${problems.join("\n    ")}`);
  } else console.log(`✓ ${md}`);
}
console.log(
  failures ? `\n${failures} arquivo(s) com problema.` : "\nTudo certo.",
);
process.exit(failures ? 1 : 0);
