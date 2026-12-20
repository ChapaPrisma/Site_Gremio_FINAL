// Converte a fonte Typst de uma prova do Fuja (prova.typ, feita no modelo fdn.typ) num rascunho do
// Markdown de resolução. É rascunho: a fonte pode estar mais velha que o PDF publicado, e o PDF manda.
// Depois de gerar, rode o conferir.mjs, corrija à mão o que ele apontar e descreva as figuras
// (saem como "[DESCREVER: ...]").
//
// Uso: node scripts/fujas/typst-para-md.mjs <pasta com prova.typ> <pasta do fuja> [--force]
// O nome da pasta da fonte é o id da prova (ex.: MAT2454-2019-P2). Sem --force, não sobrescreve um
// Markdown que já existe (ele pode ter correções feitas à mão).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { frontMatter, locatePages, pdfPages } from "./lib.mjs";

const warnings = [];
const warn = (msg) => warnings.push(msg);

// ---------------------------------------------------------------------------------------------
// Fórmulas: Typst → LaTeX

const SYMBOLS = {
  alpha: "\\alpha",
  beta: "\\beta",
  gamma: "\\gamma",
  delta: "\\delta",
  epsilon: "\\varepsilon",
  "epsilon.alt": "\\epsilon",
  zeta: "\\zeta",
  eta: "\\eta",
  theta: "\\theta",
  "theta.alt": "\\vartheta",
  iota: "\\iota",
  kappa: "\\kappa",
  lambda: "\\lambda",
  mu: "\\mu",
  nu: "\\nu",
  xi: "\\xi",
  pi: "\\pi",
  rho: "\\rho",
  sigma: "\\sigma",
  tau: "\\tau",
  upsilon: "\\upsilon",
  phi: "\\varphi",
  "phi.alt": "\\phi",
  chi: "\\chi",
  psi: "\\psi",
  omega: "\\omega",
  Gamma: "\\Gamma",
  Delta: "\\Delta",
  Theta: "\\Theta",
  Lambda: "\\Lambda",
  Xi: "\\Xi",
  Pi: "\\Pi",
  Sigma: "\\Sigma",
  Phi: "\\Phi",
  Psi: "\\Psi",
  Omega: "\\Omega",
  RR: "\\mathbb{R}",
  NN: "\\mathbb{N}",
  ZZ: "\\mathbb{Z}",
  QQ: "\\mathbb{Q}",
  CC: "\\mathbb{C}",
  partial: "\\partial",
  nabla: "\\nabla",
  infinity: "\\infty",
  oo: "\\infty",
  dot: "\\cdot",
  "dot.c": "\\cdot",
  times: "\\times",
  div: "\\div",
  in: "\\in",
  "in.not": "\\notin",
  perp: "\\perp",
  parallel: "\\parallel",
  without: "\\setminus",
  approx: "\\approx",
  prop: "\\propto",
  equiv: "\\equiv",
  subset: "\\subset",
  "subset.eq": "\\subseteq",
  "subset.not": "\\not\\subset",
  supset: "\\supset",
  union: "\\cup",
  sect: "\\cap",
  forall: "\\forall",
  exists: "\\exists",
  emptyset: "\\emptyset",
  ell: "\\ell",
  hbar: "\\hbar",
  "planck.reduce": "\\hbar",
  "plus.minus": "\\pm",
  "minus.plus": "\\mp",
  "chevron.l": "\\langle",
  "chevron.r": "\\rangle",
  "angle.l": "\\langle",
  "angle.r": "\\rangle",
  "chevron.l.double": "\\langle\\!\\langle",
  "chevron.r.double": "\\rangle\\!\\rangle",
  compose: "\\circ",
  "circle.small": "\\circ",
  degree: "^\\circ",
  star: "\\star",
  ast: "\\ast",
  quad: "\\quad",
  qquad: "\\qquad",
  wide: "\\qquad",
  thin: "\\,",
  med: "\\:",
  thick: "\\;",
  dif: "\\mathrm{d}",
  Dif: "\\mathrm{D}",
  dots: "\\dots",
  "dots.c": "\\cdots",
  "dots.h": "\\ldots",
  "dots.v": "\\vdots",
  "dots.down": "\\ddots",
  "arrow.r": "\\rightarrow",
  "arrow.l": "\\leftarrow",
  "arrow.r.double": "\\Rightarrow",
  "arrow.l.r.double": "\\Leftrightarrow",
  "arrow.l.r": "\\leftrightarrow",
  "arrow.r.long": "\\longrightarrow",
  "arrow.t": "\\uparrow",
  "arrow.b": "\\downarrow",
  integral: "\\int",
  "integral.double": "\\iint",
  "integral.cont": "\\oint",
  sum: "\\sum",
  product: "\\prod",
  square: "\\square",
  prime: "'",
  "tilde.op": "\\sim",
  gt: ">",
  lt: "<",
  eq: "=",
  "eq.not": "\\neq",
  "lt.eq": "\\le",
  "gt.eq": "\\ge",
};
for (const f of [
  "lim",
  "max",
  "min",
  "sup",
  "inf",
  "det",
  "dim",
  "exp",
  "ln",
  "log",
  "sin",
  "cos",
  "tan",
  "sec",
  "csc",
  "cot",
  "arctan",
  "arcsin",
  "arccos",
  "sinh",
  "cosh",
  "tanh",
  "ker",
  "deg",
  "arg",
])
  SYMBOLS[f] = `\\${f}`;
// Operadores definidos nos preâmbulos das provas (math.op).
for (const f of ["Ker", "Im", "Re", "proj", "tr", "Id", "sen", "tg"])
  SYMBOLS[f] = `\\operatorname{${f}}`;

const OPERATORS = [
  ["<=>", "\\Leftrightarrow"],
  ["|->", "\\mapsto"],
  ["==>", "\\Longrightarrow"],
  ["...", "\\dots"],
  ["->", "\\to"],
  ["=>", "\\Rightarrow"],
  ["<=", "\\le"],
  [">=", "\\ge"],
  ["!=", "\\neq"],
  ["<-", "\\leftarrow"],
  [":=", ":="],
  ["||", "\\|"],
];
const ESCAPES = {
  "/": "/",
  "{": "\\{",
  "}": "\\}",
  _: "\\_",
  "&": "\\&",
  "#": "\\#",
  $: "\\$",
  "%": "\\%",
  "*": "*",
  ",": ",",
  "|": "|",
  "\\": "\\backslash ",
};
const CHARS = { "{": "\\{", "}": "\\}", "%": "\\%", "~": "\\sim ", "#": "\\#" };

function tokenizeMath(s) {
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      while (i < s.length && /\s/.test(s[i])) i++;
      toks.push({ t: "ws" });
      continue;
    }
    if (c === '"') {
      let j = i + 1;
      let v = "";
      while (j < s.length && s[j] !== '"')
        ((v += s[j] === "\\" ? s[++j] : s[j]), j++);
      toks.push({ t: "str", v });
      i = j + 1;
      continue;
    }
    if (c === "\\") {
      const n = s[i + 1];
      if (n === undefined || /\s/.test(n)) (toks.push({ t: "nl" }), (i += 1));
      else (toks.push({ t: "esc", v: n }), (i += 2));
      continue;
    }
    if (c === "#") {
      const r = new Reader(s, i);
      toks.push({ t: "code", v: parseHash(r, { math: true }) });
      i = r.i;
      continue;
    }
    let m = s.slice(i).match(/^\d+(?:\.\d+)?/);
    if (m) {
      toks.push({ t: "num", v: m[0] });
      i += m[0].length;
      continue;
    }
    m = s.slice(i).match(/^[A-Za-z]+(?:\.[A-Za-z]+)*/);
    if (m) {
      // "x.y" só é modificador de símbolo quando o nome com o ponto existe.
      let name = m[0];
      while (name.includes(".") && !SYMBOLS[name] && !FUNCTIONS[name])
        name = name.replace(/\.[A-Za-z]+$/, "");
      toks.push({ t: "id", v: name });
      i += name.length;
      continue;
    }
    const op = OPERATORS.find(([o]) => s.startsWith(o, i));
    if (op) {
      toks.push({ t: "op", v: op[1] });
      i += op[0].length;
      continue;
    }
    toks.push({ t: "ch", v: c });
    i++;
  }
  return toks;
}

// Funções de fórmula: recebem os argumentos já em LaTeX.
const FUNCTIONS = {
  sqrt: ([x]) => `\\sqrt{${x}}`,
  root: ([n, x]) => `\\sqrt[${n}]{${x}}`,
  arrow: ([x]) => `\\vec{${x}}`,
  vec: (args) => `\\begin{pmatrix} ${args.join(" \\\\ ")} \\end{pmatrix}`,
  hat: ([x]) => `\\hat{${x}}`,
  tilde: ([x]) => `\\tilde{${x}}`,
  overline: ([x]) => `\\overline{${x}}`,
  underline: ([x]) => `\\underline{${x}}`,
  macron: ([x]) => `\\bar{${x}}`,
  dot: ([x]) => `\\dot{${x}}`,
  "dot.double": ([x]) => `\\ddot{${x}}`,
  norm: ([x]) => `\\|${x}\\|`,
  abs: ([x]) => `|${x}|`,
  floor: ([x]) => `\\lfloor ${x} \\rfloor`,
  ceil: ([x]) => `\\lceil ${x} \\rceil`,
  cases: (args) => `\\begin{cases} ${args.join(" \\\\ ")} \\end{cases}`,
  binom: ([n, k]) => `\\binom{${n}}{${k}}`,
  frac: ([a, b]) => `\\frac{${a}}{${b}}`,
  bold: ([x]) => `\\mathbf{${x}}`,
  upright: ([x]) => `\\mathrm{${x}}`,
  italic: ([x]) => x,
  cal: ([x]) => `\\mathcal{${x}}`,
  bb: ([x]) => `\\mathbb{${x}}`,
  op: ([x]) => `\\operatorname{${x.replace(/^\\text\{(.*)\}$/, "$1")}}`,
  lr: ([x]) => x,
  display: ([x]) => x,
  inline: ([x]) => x,
  cancel: ([x]) => `\\cancel{${x}}`,
  underbrace: ([x, t]) => `\\underbrace{${x}}${t ? `_{${t}}` : ""}`,
  overbrace: ([x, t]) => `\\overbrace{${x}}${t ? `^{${t}}` : ""}`,
};

/** Parênteses: índice do ")" que fecha o "(" em toks[open], ou -1. */
function matchParen(toks, open) {
  let depth = 0;
  for (let k = open; k < toks.length; k++) {
    if (toks[k].t === "ch" && toks[k].v === "(") depth++;
    if (toks[k].t === "ch" && toks[k].v === ")" && --depth === 0) return k;
  }
  return -1;
}

/** Divide os tokens de um grupo nos separadores de nível zero ("," e, nas matrizes, ";"). */
function splitArgs(toks, seps) {
  const rows = [[[]]];
  let depth = 0;
  for (const tok of toks) {
    if (tok.t === "ch" && tok.v === "(") depth++;
    if (tok.t === "ch" && tok.v === ")") depth--;
    if (depth === 0 && tok.t === "ch" && seps.includes(tok.v)) {
      if (tok.v === ";") rows.push([[]]);
      else rows.at(-1).push([]);
      continue;
    }
    rows.at(-1).at(-1).push(tok);
  }
  return rows;
}

function mathCall(name, inner) {
  if (name === "mat") {
    const rows = splitArgs(inner, [",", ";"]);
    let env = "pmatrix";
    const cells = rows.map((row) =>
      row
        .filter((cell) => {
          const named = cell.filter((t) => t.t !== "ws");
          if (named[0]?.t === "id" && named[1]?.v === ":") {
            const value = named
              .slice(2)
              .map((t) => t.v)
              .join("");
            env =
              {
                "[": "bmatrix",
                "|": "vmatrix",
                "{": "Bmatrix",
                "#none": "matrix",
              }[value] ?? env;
            return false;
          }
          return true;
        })
        .map((cell) => mathToLatex(cell).trim()),
    );
    return `\\begin{${env}} ${cells
      .filter((r) => r.length)
      .map((r) => r.join(" & "))
      .join(" \\\\ ")} \\end{${env}}`;
  }
  const args = splitArgs(inner, [","])
    .flat()
    .map((cell) => mathToLatex(cell).trim());
  return FUNCTIONS[name](args);
}

/** Lê um "átomo" a partir de toks[k]: devolve { node, next }. */
function readAtom(toks, k) {
  const tok = toks[k];
  if (!tok) return { node: { tex: "" }, next: k };
  if (tok.t === "ch" && tok.v === "(") {
    const close = matchParen(toks, k);
    if (close > 0) {
      const inner = mathToLatex(toks.slice(k + 1, close));
      return { node: { tex: `(${inner})`, inner }, next: close + 1 };
    }
    return { node: { tex: "(" }, next: k + 1 };
  }
  if (tok.t === "id") {
    const after = toks[k + 1];
    if (FUNCTIONS[tok.v] || tok.v === "mat") {
      if (after?.t === "ch" && after.v === "(") {
        const close = matchParen(toks, k + 1);
        return {
          node: { tex: mathCall(tok.v, toks.slice(k + 2, close)) },
          next: close + 1,
        };
      }
      if (SYMBOLS[tok.v]) return { node: { tex: SYMBOLS[tok.v] }, next: k + 1 };
    }
    if (tok.v.length === 1) return { node: { tex: tok.v }, next: k + 1 };
    if (SYMBOLS[tok.v]) return { node: { tex: SYMBOLS[tok.v] }, next: k + 1 };
    warn(`fórmula: nome desconhecido "${tok.v}"`);
    return { node: { tex: `\\mathrm{${tok.v}}` }, next: k + 1 };
  }
  if (tok.t === "num") return { node: { tex: tok.v }, next: k + 1 };
  if (tok.t === "str")
    return { node: { tex: `\\text{${tok.v}}`, text: true }, next: k + 1 };
  if (tok.t === "esc")
    return {
      node: { tex: ESCAPES[tok.v] ?? tok.v, literal: true },
      next: k + 1,
    };
  if (tok.t === "code") return { node: { tex: tok.v }, next: k + 1 };
  if (tok.t === "op") return { node: { tex: tok.v }, next: k + 1 };
  if (tok.t === "nl")
    return { node: { tex: " \\\\ ", linebreak: true }, next: k + 1 };
  return { node: { tex: CHARS[tok.v] ?? tok.v }, next: k + 1 };
}

const braced = (node) => (node.inner !== undefined ? node.inner : node.tex);
// Índice de expoente ou subscrito: sem chaves quando é um caractere só ("t^2", "x_0").
const script = (node) => {
  const tex = braced(node);
  return /^[A-Za-z0-9]$/.test(tex) ? tex : `{${tex}}`;
};

function mathToLatex(toks) {
  const nodes = [];
  const lastReal = () => {
    for (let j = nodes.length - 1; j >= 0; j--) if (!nodes[j].ws) return j;
    return -1;
  };
  let k = 0;
  while (k < toks.length) {
    const tok = toks[k];
    if (tok.t === "ws") {
      nodes.push({ tex: " ", ws: true });
      k++;
      continue;
    }
    if (tok.t === "ch" && (tok.v === "^" || tok.v === "_")) {
      const j = lastReal();
      const { node, next } = readAtom(toks, k + 1);
      if (j < 0) nodes.push({ tex: `{}${tok.v}${script(node)}` });
      else {
        nodes[j] = { tex: `${nodes[j].tex}${tok.v}${script(node)}` };
        nodes.length = j + 1;
      }
      k = next;
      continue;
    }
    if (tok.t === "ch" && tok.v === "'") {
      const j = lastReal();
      if (j >= 0) nodes[j] = { tex: `${nodes[j].tex}'` };
      else nodes.push({ tex: "'" });
      k++;
      continue;
    }
    if (tok.t === "ch" && tok.v === "/") {
      const j = lastReal();
      let d = k + 1;
      while (toks[d]?.t === "ws") d++;
      const { node, next } = readAtom(toks, d);
      if (j < 0 || nodes[j].literal) nodes.push({ tex: "/" });
      else {
        nodes[j] = { tex: `\\frac{${braced(nodes[j])}}{${braced(node)}}` };
        nodes.length = j + 1;
        k = next;
        continue;
      }
      k++;
      continue;
    }
    const { node, next } = readAtom(toks, k);
    nodes.push(node);
    k = next;
  }
  // Junta; um comando seguido de letra precisa de espaço ("\cos x", não "\cosx").
  // Espaço junto de texto ("\text{se} (x, y)") precisa ser explícito, senão o LaTeX o engole.
  nodes.forEach((n, j) => {
    if (n.ws && (nodes[j - 1]?.text || nodes[j + 1]?.text)) n.tex = "\\ ";
  });
  let out = "";
  for (const n of nodes) {
    if (/\\[A-Za-z]+$/.test(out) && /^[A-Za-z0-9]/.test(n.tex)) out += " ";
    out += n.tex;
  }
  return out.replace(/ {2,}/g, " ");
}

function convertMath(src) {
  const display = /^\s/.test(src) && /\s$/.test(src) && src.trim().length > 0;
  const toks = tokenizeMath(src.trim());
  let tex = mathToLatex(toks).trim();
  const outer = tex.replace(/\\begin\{(\w+)\}[\s\S]*?\\end\{\1\}/g, "");
  if (display && (outer.includes(" \\\\ ") || /(^|[^\\])&/.test(outer)))
    tex = `\\begin{aligned} ${tex} \\end{aligned}`;
  return display ? `\n\n$$${tex}$$\n\n` : `$${tex}$`;
}

// ---------------------------------------------------------------------------------------------
// Texto: Typst → Markdown

class Reader {
  constructor(s, i = 0) {
    this.s = s;
    this.i = i;
  }
  peek(n = 0) {
    return this.s[this.i + n];
  }
  eof() {
    return this.i >= this.s.length;
  }
  skipWs() {
    while (!this.eof() && /\s/.test(this.peek())) this.i++;
  }
}

function readString(r) {
  r.i++; // "
  let v = "";
  while (!r.eof() && r.peek() !== '"') {
    if (r.peek() === "\\") {
      r.i++;
      v += r.peek() === "n" ? "\n" : r.peek();
    } else v += r.peek();
    r.i++;
  }
  r.i++;
  return v;
}

/** Lê "$...$" e devolve a fórmula em Markdown. */
function readMath(r) {
  r.i++; // $
  const start = r.i;
  while (!r.eof() && r.peek() !== "$") {
    if (r.peek() === "\\") r.i++;
    else if (r.peek() === '"') {
      readString(r);
      continue;
    }
    r.i++;
  }
  const src = r.s.slice(start, r.i);
  r.i++;
  return convertMath(src);
}

function parseValue(r) {
  r.skipWs();
  const c = r.peek();
  if (c === '"') return { type: "str", value: readString(r) };
  if (c === "[") return { type: "content", value: readContent(r) };
  if (c === "(") return { type: "array", value: parseArgs(r) };
  if (c === "$") return { type: "content", value: readMath(r) };
  // Chamada dentro de argumento, sem "#": grid(..., figura("q8.png")).
  if (/^[A-Za-z][A-Za-z0-9_.-]*[([]/.test(r.s.slice(r.i)))
    return { type: "content", value: parseCall(r) };
  const start = r.i;
  let depth = 0;
  while (!r.eof()) {
    const ch = r.peek();
    if (ch === '"') {
      readString(r);
      continue;
    }
    if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) {
      if (depth === 0) break;
      depth--;
    } else if (ch === "," && depth === 0) break;
    r.i++;
  }
  return { type: "raw", value: r.s.slice(start, r.i).trim() };
}

function parseArgs(r) {
  r.i++; // (
  const args = [];
  for (;;) {
    r.skipWs();
    if (r.eof()) break;
    if (r.peek() === ")") {
      r.i++;
      break;
    }
    const named = r.s.slice(r.i).match(/^([A-Za-z][A-Za-z0-9-]*)\s*:(?!:)/);
    let name = null;
    if (named) {
      name = named[1];
      r.i += named[0].length;
    }
    args.push({ name, ...parseValue(r) });
    r.skipWs();
    if (r.peek() === ",") r.i++;
  }
  return args;
}

function readContent(r) {
  r.i++; // [
  const value = parseMarkup(r, "]");
  r.i++; // ]
  return value;
}

const block = (text) => `\n\n${text.trim()}\n\n`;
const labelled = (label, body) => {
  const text = body.trim();
  return block(
    text.startsWith("$$") ? `**${label}**\n\n${text}` : `**${label}** ${text}`,
  );
};
const argText = (arg) => (arg ? (arg.type === "array" ? "" : arg.value) : "");

function renderCall(name, args, bodies, { math }) {
  const pos = args.filter((a) => !a.name);
  const named = Object.fromEntries(
    args.filter((a) => a.name).map((a) => [a.name, a]),
  );
  const body = bodies.join("");
  if (math) {
    if (name === "h") return "\\quad ";
    if (name === "text") return `\\text{${body}}`;
    warn(`fórmula: código #${name} ignorado`);
    return "";
  }
  switch (name) {
    case "pag":
    case "metadata":
    case "pagebreak":
    case "it":
      return "";
    case "qn":
    case "questao": {
      const topicos = (named.topicos?.value ?? []).map(argText);
      const pontos = named.pontos
        ? argText(named.pontos).replace(".", ",")
        : "";
      return `\n\n@@QUESTAO ${argText(pos[0])}|${pontos}|${topicos.join("\u0001")}@@\n\n${body}\n\n`;
    }
    case "resolucao":
      return `\n\n@@RESOLUCAO ${argText(named.padrao)}@@\n\n${body}\n\n`;
    case "ideia":
      return labelled("Ideia-chave.", body);
    case "resposta":
      return labelled("Resposta.", body);
    case "armadilha":
      return labelled("Armadilha.", body);
    case "checagem":
      return labelled("Checagem.", body);
    case "item":
      return block(`**(${argText(pos[0])})** ${body.trim()}`);
    case "alt":
      return block(`- **${argText(pos[0])})** ${body.trim()}`);
    case "parte":
      return block(`**${(body || argText(pos[0])).trim()}**`);
    case "strong":
      return `**${body}**`;
    case "emph":
      return `*${body}*`;
    case "text":
    case "underline":
    case "sub":
    case "super":
    case "box":
    case "smallcaps":
      return body || argText(pos[0]);
    case "block":
    case "align":
    case "pad":
      return block(body);
    case "h":
      return " ";
    case "v":
    case "linebreak":
    case "parbreak":
      return "\n\n";
    case "rotulo":
      return argText(pos[0]).toUpperCase();
    case "ilegivel":
      return "(ilegível no original)";
    case "figura":
    case "image": {
      const legenda = named.legenda ? argText(named.legenda).trim() : "";
      warn(`figura a descrever: ${argText(pos[0])}`);
      return block(
        `> **Figura.** [DESCREVER: ${argText(pos[0])}]${legenda ? ` Legenda: "${legenda.replace(/"/g, "'")}"` : ""}`,
      );
    }
    case "grid":
    case "stack":
      for (const a of pos)
        if (a.type === "raw" && a.value)
          warn(`#${name}: argumento não lido: ${a.value.slice(0, 60)}`);
      return block(
        pos
          .filter((a) => a.type === "content")
          .map((a) => a.value.trim())
          .join("\n\n") + body,
      );
    default:
      warn(`comando #${name} sem regra: mantive só o conteúdo`);
      return (
        body ||
        pos
          .filter((a) => a.type === "content" || a.type === "str")
          .map((a) => a.value)
          .join(" ")
      );
  }
}

/** Lê "#nome(...)[...]" (r.i aponta para o "#") e devolve o Markdown (ou LaTeX, dentro de fórmula). */
function parseHash(r, options) {
  r.i++; // #
  return parseCall(r, options);
}

/** Lê "nome(...)[...]" a partir do nome. */
function parseCall(r, { math = false } = {}) {
  const m = r.s
    .slice(r.i)
    .match(/^[A-Za-z][A-Za-z0-9_-]*(?:\.[A-Za-z][A-Za-z0-9_-]*)*/);
  if (!m) return math ? "\\#" : "\\#";
  const name = m[0];
  r.i += name.length;
  if (["let", "set", "show", "import", "include"].includes(name)) {
    // Pula a instrução até o fim da linha, respeitando parênteses e colchetes abertos.
    let depth = 0;
    while (!r.eof()) {
      const ch = r.peek();
      if (ch === '"') {
        readString(r);
        continue;
      }
      if ("([{".includes(ch)) depth++;
      if (")]}".includes(ch)) depth--;
      if (ch === "\n" && depth <= 0) break;
      r.i++;
    }
    return "";
  }
  const args = r.peek() === "(" ? parseArgs(r) : [];
  const bodies = [];
  while (r.peek() === "[") bodies.push(readContent(r));
  return renderCall(name, args, bodies, { math });
}

function parseMarkup(r, stop) {
  let out = "";
  while (!r.eof()) {
    const c = r.peek();
    if (stop && c === stop) return out;
    if (
      c === "/" &&
      r.peek(1) === "/" &&
      (r.i === 0 || /\s/.test(r.s[r.i - 1]))
    ) {
      while (!r.eof() && r.peek() !== "\n") r.i++;
      continue;
    }
    if (c === "/" && r.peek(1) === "*") {
      const end = r.s.indexOf("*/", r.i + 2);
      r.i = end < 0 ? r.s.length : end + 2;
      continue;
    }
    if (c === "\\") {
      const n = r.peek(1);
      if (n === undefined || /\s/.test(n)) {
        out += "\n\n";
        r.i++;
      } else {
        out += "*_$".includes(n) ? `\\${n}` : n;
        r.i += 2;
      }
      continue;
    }
    if (c === "$") {
      out += readMath(r);
      continue;
    }
    if (c === "#") {
      out += parseHash(r);
      continue;
    }
    if (c === "*") {
      out += "**";
      r.i++;
      continue;
    }
    if (c === "_") {
      out += "*";
      r.i++;
      continue;
    }
    if (c === "[") {
      out += `[${readContent(r)}]`;
      continue;
    }
    if (c === "<" && /^<[a-z][a-z0-9-]*>/.test(r.s.slice(r.i))) {
      r.i = r.s.indexOf(">", r.i) + 1;
      continue;
    }
    if (r.s.startsWith("---", r.i)) {
      out += "—";
      r.i += 3;
      continue;
    }
    if (r.s.startsWith("--", r.i)) {
      out += "–";
      r.i += 2;
      continue;
    }
    out += c === "~" ? " " : c;
    r.i++;
  }
  return out;
}

/** Arruma o Markdown: tira recuo, junta espaços, no máximo uma linha em branco seguida. */
function tidy(md) {
  return md
    .split("\n")
    .map((line) => line.trim().replace(/ {2,}/g, " "))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ---------------------------------------------------------------------------------------------

function convert(sourceDir, fujaDir, { force }) {
  const id = basename(sourceDir);
  const typ = readFileSync(join(sourceDir, "prova.typ"), "utf8").replace(
    /\r\n/g,
    "\n",
  );
  const field = (k) => typ.match(new RegExp(`${k}:\\s*"([^"]*)"`))?.[1];
  const materia = field("materia");
  const codigo = field("codigo");
  const prova = field("prova");
  const ano = field("ano");
  const arquivo = `${id}_resolucao`;
  const out = join(fujaDir, `${arquivo}.md`);
  if (existsSync(out) && !force)
    throw new Error(`${out} já existe (use --force para sobrescrever)`);
  const pdfPath = join(fujaDir, `${arquivo}.pdf`);
  if (!existsSync(pdfPath))
    throw new Error(`falta o PDF publicado: ${pdfPath}`);
  const pdfText = pdfPages(pdfPath).join("\n");
  const emRevisao = pdfText.includes("Resolução em revisão");
  if (pdfText.includes("Prova original:"))
    warn(
      'o PDF tem o aviso "Prova original:": escreva a seção ## Origem à mão',
    );

  const md = parseMarkup(new Reader(typ));
  const parts = md.split(/@@(QUESTAO|RESOLUCAO) ([^@]*)@@/);
  const intro = tidy(parts[0]);
  const questions = [];
  for (let k = 1; k < parts.length; k += 3) {
    const [kind, header, text] = [parts[k], parts[k + 1], parts[k + 2]];
    if (kind === "QUESTAO") {
      const [n, pontos, topicos] = header.split("|");
      questions.push({
        n,
        pontos,
        topicos: topicos ? topicos.split("\u0001") : [],
        statement: tidy(text),
        solution: null,
      });
    } else {
      const q = questions.at(-1);
      q.padrao = header;
      // Texto depois do bloco de resolução (antes da próxima questão) pertence à resolução.
      q.solution = tidy(text);
    }
  }
  const pages = locatePages(
    questions.map((q) => q.statement),
    pdfPath,
  );
  const sections = questions.map((q, i) => {
    const lines = [
      `<!-- página ${pages[i]} -->`,
      `## Questão ${q.n}${q.pontos ? ` · ${q.pontos} pontos` : ""}`,
      "",
      `<!-- questao: ${id}-Q${q.n} -->`,
      "",
    ];
    if (q.topicos.length)
      lines.push(`**Tópicos:** ${q.topicos.join(" · ")}`, "");
    lines.push("### Enunciado", "", q.statement, "");
    if (q.solution !== null)
      lines.push(
        `### Resolução${q.padrao ? ` · padrão ${q.padrao}` : ""}`,
        "",
        q.solution,
        "",
      );
    return lines.join("\n");
  });
  const text = [
    frontMatter({
      arquivo,
      pdf: `${arquivo}.pdf`,
      materia,
      codigo,
      prova,
      conjunto: "prova",
      versao: "resolucao",
      ano: Number(ano),
      em_revisao: emRevisao,
      questoes: questions.map((q) => `${id}-Q${q.n}`),
    }),
    `# ${materia} · ${codigo} · ${prova} ${ano} · Resolução`,
    "",
    ...(emRevisao
      ? [
          "> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.",
          "",
        ]
      : []),
    intro,
    "",
    ...sections,
  ].join("\n");
  writeFileSync(out, `${text.replace(/\n{3,}/g, "\n\n").trimEnd()}\n`);
  return out;
}

const argv = process.argv.slice(2);
const force = argv.includes("--force");
const [sourceDir, fujaDir] = argv.filter((a) => a !== "--force");
if (!sourceDir || !fujaDir) {
  console.error(
    "uso: node scripts/fujas/typst-para-md.mjs <pasta com prova.typ> <pasta do fuja> [--force]",
  );
  process.exit(2);
}
const written = convert(sourceDir, fujaDir, { force });
console.log(`gerado: ${written}`);
for (const w of [...new Set(warnings)]) console.log(`  aviso: ${w}`);
