// Peças comuns aos scripts do Fuja: ler o Markdown de um arquivo, extrair o texto do PDF e
// reduzir os dois a uma contagem de letras e números que dá para comparar.
// O padrão do Markdown está em docs/fujas.md.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Separa o cabeçalho (front matter) do corpo. O cabeçalho é YAML simples: chave: valor, listas em [a, b]. */
export function parseMarkdown(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) throw new Error('falta o cabeçalho entre --- e ---');
  const meta = {};
  for (const line of match[1].split('\n')) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value.startsWith('['))
      value = value
        .slice(1, -1)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
    else if (/^".*"$/.test(value)) value = value.slice(1, -1);
    else if (value === 'true' || value === 'false') value = value === 'true';
    else if (/^\d+$/.test(value)) value = Number(value);
    else if (value === 'null') value = null;
    meta[kv[1]] = value;
  }
  return { meta, body: source.slice(match[0].length) };
}

/** Texto do PDF, uma string por página. Precisa do pdftotext (poppler) no PATH. */
export function pdfPages(pdfPath) {
  const text = execFileSync('pdftotext', ['-enc', 'UTF-8', pdfPath, '-'], {
    maxBuffer: 64 * 1024 * 1024,
  }).toString('utf8');
  const pages = text.replace(/\r\n/g, '\n').split('\f');
  if (pages.at(-1).trim() === '') pages.pop();
  return pages;
}

// Trechos fixos do modelo dos PDFs que não entram no Markdown: cabeçalho, rodapé, créditos e contato.
const PDF_BOILERPLATE = [
  /Fuja das P\d · uma iniciativa da chapa Prisma · [^@\n]*@prisma\.poli(?:\s*\d+\s*\/\s*\d+)?/g,
  /Achou um erro ou quer ajudar com outra matéria\? Fale com a gente: @prisma\.poli/g,
  /Achou (algo|um erro)\? Avise\s+em\s+@prisma\.poli\.?/g,
  /(?<=^|\s)(Transcrição|Resolução|Revisão): .*?(?=Prova original:|Transcrição:|Resolução:|Revisão:|$)/gm,
  /^PRISMA$/gm,
  /^POLI-USP$/gm,
  /^GRÊMIO POLITÉCNICO$/gm,
  /^FUJA DAS P\d$/gm,
];

/** Texto do PDF sem o que é do modelo (marca, rodapé, créditos). `firstPageTitle` também sai da página 1. */
export function cleanPdfText(pages, { firstPageTitle, codigo } = {}) {
  let text = pages.join('\n');
  // Linhas de cabeçalho começam pelo código da disciplina ("4323204 · P3 2024 · RESOLUÇÃO", às vezes
  // com as letras espaçadas); quando o nome do bloco é longo, o fim ("· RESOLUÇÃO") cai na linha de baixo.
  // A palavra PRISMA, do lado, às vezes sai embaralhada com o código ("PRISM4A323204·P3BLOCO").
  // A palavra PRISMA, do lado, às vezes sai intercalada com o código ("P4R3I S2 3M2A0 4 · P3 BLOCO"):
  // tira as letras P, R, I, S, M, A, nessa ordem, do trecho antes do primeiro "·".
  const squash = (line) => {
    const sq = line.replace(/\s/g, '');
    const dot = sq.indexOf('·');
    if (dot < 0) return sq;
    let head = '';
    let k = 0;
    for (const ch of sq.slice(0, dot)) {
      if (k < 6 && ch === 'PRISMA'[k]) k++;
      else head += ch;
    }
    return k === 6 || k === 0 ? head + sq.slice(dot) : sq;
  };
  const isHeader = (line) => codigo && squash(line).startsWith(`${codigo}·`);
  const lines = text.split('\n');
  const kept = [];
  for (let i = 0; i < lines.length; i++) {
    if (!isHeader(lines[i])) {
      kept.push(lines[i]);
      continue;
    }
    // Continuação do cabeçalho na linha seguinte: maiúsculas terminando em "· RESOLUÇÃO" ou "· ENUNCIADO".
    const next = lines[i + 1] ?? '';
    if (/(^|·)(RESOLUÇÃO|ENUNCIADO)$/.test(next.replace(/\s/g, '')) && next === next.toUpperCase())
      i++;
  }
  text = kept.join('\n');
  if (firstPageTitle) text = text.replace(new RegExp(`^${escapeRegExp(firstPageTitle)}$`, 'm'), '');
  for (const re of PDF_BOILERPLATE) text = text.replace(re, '');
  // Os PDFs atuais dizem "da Prisma"; nos nossos textos é "do Grêmio" (docs/fujas.md).
  text = text.replace(/\bda\s+Prisma\b/g, 'do Grêmio').replace(/\bpela\s+Prisma\b/g, 'pelo Grêmio');
  // O número grande antes de "Questão N" é decoração.
  text = text.replace(/^(\d+) (Questão \1)\b/gm, '$2');
  return text.replace(/­/g, ''); // hífen opcional de quebra de linha
}

const GREEK = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  vartheta: 'θ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  rho: 'ρ',
  varrho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  upsilon: 'υ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Sigma: 'Σ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  hbar: 'ℏ',
  ell: 'ℓ',
  partial: '∂',
  nabla: '∇',
};
// Comandos cujo nome aparece escrito no PDF (cos, sen, exp...).
const NAMED = [
  'arccos',
  'arcsin',
  'arctan',
  'cos',
  'sin',
  'tan',
  'cot',
  'sec',
  'csc',
  'cosh',
  'sinh',
  'tanh',
  'exp',
  'ln',
  'log',
  'lim',
  'max',
  'min',
  'det',
  'dim',
  'ker',
  'deg',
  'sup',
  'inf',
  'arg',
  'Re',
  'Im',
];
// Comandos que viram um símbolo impresso.
const SYMBOL_COMMANDS = {
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  ne: '≠',
  neq: '≠',
  approx: '≈',
  sqrt: '√',
  int: '∫',
  iint: '∬',
  oint: '∮',
  sum: '∑',
  prod: '∏',
  infty: '∞',
  Rightarrow: '⇒',
  implies: '⇒',
  Leftrightarrow: '⇔',
  iff: '⇔',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  mapsto: '↦',
  langle: '⟨',
  rangle: '⟩',
  cdot: '⋅',
  times: '×',
  pm: '±',
  mp: '∓',
  perp: '⟂',
  parallel: '∥',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  forall: '∀',
  exists: '∃',
  neg: '¬',
  land: '∧',
  lor: '∨',
  oplus: '⊕',
  circ: '∘',
  degree: '°',
  mid: '|',
  vert: '|',
  lvert: '|',
  rvert: '|',
  Vert: '‖',
  lVert: '‖',
  rVert: '‖',
  equiv: '≡',
  propto: '∝',
  sim: '∼',
  cong: '≅',
};
// Símbolos que o conferidor conta, além de letras e algarismos: um sinal trocado aparece na diferença.
export const COUNTED_SYMBOLS = new Set('−+=<>≤≥≠≈√∫∬∮∑∏∞⇒⇔→←⟨⟩×±∓⟂∥∈∉⊂⊆∪∩∀∃|‖≡∝′″°%');

/** LaTeX de uma fórmula reduzido aos caracteres que o PDF mostra (sem a estrutura). */
export function latexToChars(tex) {
  return tex
    .replace(
      /\\(?:text|mathrm|operatorname|mathbf|mathit|textbf|boldsymbol|mathbb|mathcal)\{([^{}]*)\}/g,
      ' $1 ',
    )
    .replace(/\\begin\{array\}\{[a-z|]*\}/g, ' ')
    .replace(/\\(begin|end)\{[a-z*]+\}/g, ' ')
    .replace(/\\%/g, '%')
    .replace(/\\\|/g, ' ‖ ')
    .replace(/\\([A-Za-z]+)/g, (all, name) =>
      GREEK[name]
        ? ` ${GREEK[name]} `
        : NAMED.includes(name)
          ? ` ${name} `
          : SYMBOL_COMMANDS[name]
            ? ` ${SYMBOL_COMMANDS[name]} `
            : ' ',
    )
    .replace(/''/g, '″')
    .replace(/'/g, '′')
    .replace(/-/g, '−')
    .replace(/[{}^_&\\$]/g, ' ');
}

/** Corpo do Markdown reduzido ao texto que deve aparecer no PDF. */
export function markdownToText(body) {
  const prose = body
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^# .*$/m, ' ') // o título do arquivo é montado a partir do cabeçalho do PDF
    .replace(/^## Origem$/gm, ' ')
    .replace(/^### Enunciado$/gm, ' ')
    .replace(/\*\*Tópicos:\*\*/g, ' ')
    .replace(/\*\*Nota do transcritor\.\*\*/g, ' N. do T. ')
    .replace(/\*\*Origem:\*\*/g, ' ')
    // Figura: a descrição é nossa e não conta; contam só os rótulos e a legenda impressos no PDF,
    // escritos entre aspas depois de "Rótulos:" e "Legenda:".
    .replace(
      /^> \*\*Figura[^\n]*$/gm,
      (line) =>
        [...line.matchAll(/(?:Rótulos|Legenda): "([^"]*)"/g)].map((m) => m[1]).join(' ') || ' ',
    );
  // Fora das fórmulas, tira a marcação do Markdown; dentro, converte o LaTeX.
  return prose
    .split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/)
    .map((part, i) =>
      i % 2
        ? latexToChars(part.replace(/^\$\$?|\$?\$$/g, ''))
        : part
            .replace(/\*\*|`/g, ' ')
            .replace(/^#+ /gm, ' ')
            .replace(/^> ?/gm, ' ')
            .replace(/^- /gm, ' '),
    )
    .join(' ');
}

/** Normaliza para comparar: letras matemáticas viram letras comuns, tudo minúsculo. */
function normalize(text) {
  return text
    .normalize('NFKC')
    .replace(/ϕ/g, 'φ')
    .replace(/ħ/g, 'ℏ')
    .replace(/(\p{Script=Greek})’/gu, '$1′') // "ψ’" no texto corrido do PDF é derivada
    .toLowerCase();
}

/** Contagem de letras, algarismos e dos símbolos de COUNTED_SYMBOLS. */
export function charCounts(text) {
  const counts = new Map();
  for (const ch of normalize(text)) {
    if (/[\p{L}\p{N}]/u.test(ch) || COUNTED_SYMBOLS.has(ch))
      counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  return counts;
}

/** Palavras da prosa (só letras latinas, 3 ou mais), para apontar onde está a diferença. */
export function wordCounts(text) {
  const counts = new Map();
  // "r e s p o s t a" → "resposta": junta 3 ou mais pedaços de 1 ou 2 letras separados por um espaço.
  const collapsed = normalize(text).replace(
    /(?<!\p{L})\p{L}{1,2}(?: \p{L}{1,2}){2,}(?!\p{L})/gu,
    (m) => m.replace(/ /g, ''),
  );
  for (const w of collapsed.match(/[\p{L}ℏ]+/gu) ?? []) {
    if (w.length >= 3 && /^[a-zà-ÿ]+$/.test(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return counts;
}

/** Diferença entre duas contagens: o que sobra de cada lado. */
export function diffCounts(a, b) {
  const onlyA = [];
  const onlyB = [];
  for (const key of new Set([...a.keys(), ...b.keys()])) {
    const d = (a.get(key) ?? 0) - (b.get(key) ?? 0);
    if (d > 0) onlyA.push([key, d]);
    if (d < 0) onlyB.push([key, -d]);
  }
  return { onlyA, onlyB };
}

export const readText = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const words = (text) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, ' ')
    .match(/[a-zà-ÿ]{3,}/g) ?? [];

/** As palavras de `needle` aparecem em ordem em `hay`, com no máximo `gap` palavras entre uma e outra? */
function inOrder(hay, needle, gap) {
  for (let start = 0; start < hay.length; start++) {
    if (hay[start] !== needle[0]) continue;
    let at = start;
    let ok = true;
    for (const word of needle.slice(1)) {
      const next = hay.indexOf(word, at + 1);
      if (next < 0 || next - at - 1 > gap) {
        ok = false;
        break;
      }
      at = next;
    }
    if (ok) return true;
  }
  return false;
}

/**
 * Página do PDF em que começa cada trecho: a primeira (a partir da anterior) que contém as primeiras
 * palavras dele, em ordem. Fórmulas não entram na busca; como os nomes de função de dentro delas
 * (sec, tan, lim) aparecem no texto do PDF, aceita poucas palavras intercaladas.
 */
export function locatePages(snippets, pdfPath) {
  const pages = pdfPages(pdfPath).map(words);
  let current = 0;
  return snippets.map((snippet) => {
    const w = words(snippet);
    for (let take = Math.min(6, w.length); take >= 2; take--) {
      const found = pages.findIndex(
        (p, i) => i >= current && inOrder(p, w.slice(0, take), take > 2 ? 4 : 0),
      );
      if (found >= 0) {
        current = found;
        return found + 1;
      }
    }
    throw new Error(`não achei no PDF o começo de: ${snippet.slice(0, 80)}`);
  });
}

/** Cabeçalho YAML na ordem dos campos dados; códigos só com algarismos vão entre aspas. */
export function frontMatter(fields) {
  const lines = Object.entries(fields)
    .filter(([, v]) => v !== undefined)
    .map(
      ([k, v]) =>
        `${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : typeof v === 'string' && /^\d+$/.test(v) ? `"${v}"` : v}`,
    );
  return `---\n${lines.join('\n')}\n---\n`;
}
