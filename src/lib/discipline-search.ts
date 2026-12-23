// Busca de disciplinas pelo código ou pelo nome. Entende código ("MAT2453", "mat24", "pme 31"),
// nome sem acento, erro de digitação ("calcuo"), algarismo romano ou arábico ("Cálculo II" =
// "calculo 2") e os apelidos da Poli ("algelin", "mecflu", "resmat", "fisexp"...).
// Lógica pura, sem tela nem rede: os casos de teste estão em e2e/discipline-search.spec.ts.
// Veio da busca do site antigo (busca-disciplina.js), reescrita em TypeScript.

export type SearchItem = { code: string; name: string };

type IndexedItem = SearchItem & { lowerCode: string; words: string[] };

export type SearchIndex = {
  items: IndexedItem[];
  // Cada palavra distinta dos nomes, comparada uma vez só por busca.
  vocabulary: string[];
};

const stopWords = new Set([
  'a',
  'o',
  'as',
  'os',
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'em',
  'na',
  'no',
  'para',
  'com',
  'por',
  'ao',
  'aos',
  'à',
]);

const romanNumerals: Record<string, string> = {
  i: '1',
  ii: '2',
  iii: '3',
  iv: '4',
  v: '5',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  x: '10',
};

// Apelido → o que ele quer dizer, já normalizado. Com "|", alternativas tentadas em ordem até
// alguma achar algo.
const nicknames: Record<string, string> = {
  calc: 'calculo',
  cdi: 'calculo diferencial integral',
  calcnum: 'calculo numerico|metodos numericos',
  numerico: 'numerico',
  algelin: 'algebra linear',
  alglin: 'algebra linear',
  al: 'algebra linear',
  gaal: 'geometria analitica algebra linear',
  vetores: 'vetores geometria',
  ga: 'geometria analitica',
  mecflu: 'mecanica fluidos',
  fluidos: 'mecanica fluidos',
  resmat: 'resistencia materiais',
  mecsol: 'mecanica solidos',
  termo: 'termodinamica',
  eletromag: 'eletromagnetismo',
  eletro: 'eletricidade',
  fisexp: 'fisica experimental',
  labfis: 'fisica experimental',
  fis: 'fisica',
  mec: 'mecanica',
  qui: 'quimica',
  probest: 'probabilidade estatistica|probabilidade|estatistica',
  prob: 'probabilidade',
  estat: 'estatistica',
  edo: 'equacoes diferenciais|calculo 2',
  intro: 'introducao',
  introcomp: 'introducao computacao',
  mac: 'mac',
  comp: 'computacao',
  eng: 'engenharia',
  lab: 'laboratorio',
  desenho: 'desenho',
  sinais: 'sinais sistemas',
  circuitos: 'circuitos eletricos',
};

// Minúsculas, sem acento, número separado das letras ("MAT2453" → "mat 2453") e só letras,
// números e espaços.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function words(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((word) => word && !stopWords.has(word))
    .map((word) => romanNumerals[word] ?? word);
}

// Distância de edição, com a troca de duas letras vizinhas contando como um erro só. Para de
// contar quando passa do limite.
function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let beforePrevious: number[] | null = null;
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let smallest = i;
    for (let j = 1; j <= b.length; j++) {
      let value = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (beforePrevious && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, beforePrevious[j - 2] + 1);
      }
      current.push(value);
      smallest = Math.min(smallest, value);
    }
    if (smallest > limit) return limit + 1;
    beforePrevious = previous;
    previous = current;
  }
  return previous[b.length];
}

// Quanto uma palavra da busca casa com uma palavra do nome: 3 igual, 2 começo, 1 com erro de
// digitação, 0 nada.
function wordScore(query: string, word: string): number {
  if (query === word) return 3;
  // "Cálculo 2" nunca vira "Cálculo 1".
  if (/^\d+$/.test(query) || /^\d+$/.test(word)) return 0;
  if (query.length >= 2 && word.startsWith(query)) return 2;
  if (query.length >= 4) {
    const limit = query.length >= 7 ? 2 : 1;
    if (
      editDistance(query, word.slice(0, query.length + limit), limit) <= limit ||
      editDistance(query, word, limit) <= limit
    ) {
      return 1;
    }
  }
  return 0;
}

// Prepara a lista uma vez só, para as buscas seguintes serem rápidas.
export function buildSearchIndex(list: SearchItem[]): SearchIndex {
  const items = list.map((item) => ({
    ...item,
    lowerCode: item.code.toLowerCase(),
    words: words(item.name),
  }));
  return { items, vocabulary: [...new Set(items.flatMap((item) => item.words))] };
}

type Scored = { item: IndexedItem; score: number };

function byName(index: SearchIndex, queries: string[], allowedMisses: number): Scored[] {
  // Para cada palavra da busca, as palavras do vocabulário que casam com ela e quanto.
  const scores = queries.map((query) => {
    const map = new Map<string, number>();
    for (const word of index.vocabulary) {
      const score = wordScore(query, word);
      if (score) map.set(word, score);
    }
    return map;
  });
  const found: Scored[] = [];
  for (const item of index.items) {
    let score = 0;
    let misses = 0;
    for (const map of scores) {
      let best = 0;
      for (const word of item.words) {
        best = Math.max(best, map.get(word) ?? 0);
        if (best === 3) break;
      }
      if (!best && ++misses > allowedMisses) break;
      score += best;
    }
    if (misses > allowedMisses) continue;
    // O nome começa pelo que foi digitado.
    if (item.words[0] && wordScore(queries[0], item.words[0]) >= 2) score += 2;
    // Nomes do tamanho da busca primeiro.
    score += Math.max(0, 3 - Math.abs(item.words.length - queries.length) * 0.4);
    found.push({ item, score: score - misses * 4 });
  }
  return found;
}

// As disciplinas mais prováveis para o texto digitado, da mais para a menos provável.
export function searchDisciplines(index: SearchIndex, text: string, limit = 8): SearchItem[] {
  const compact = normalize(text).replace(/ /g, '');
  if (!compact) return [];

  // Pelo código: "mat2453", "pme31", "4323".
  const byCode: Scored[] = /^[a-z]{0,3}\d{1,7}$|^[a-z]{3}\d*$/.test(compact)
    ? index.items
        .filter((item) => item.lowerCode.startsWith(compact))
        .map((item) => ({
          item,
          score: 1000 - item.code.length + (item.lowerCode === compact ? 100 : 0),
        }))
    : [];

  // Pelo nome, com os apelidos trocados pelo que querem dizer ("calc 2" → "calculo 2"). Um
  // apelido com alternativas gera uma busca para cada, e vale a primeira que achar algo.
  const base = words(text);
  let variants: string[][] = [[]];
  for (const query of base) {
    const alternatives = nicknames[query]
      ? nicknames[query].split('|').map((option) => option.split(' '))
      : [[query]];
    variants = variants
      .flatMap((variant) => alternatives.map((option) => [...variant, ...option]))
      .slice(0, 6);
  }
  // Apelido escrito separado ("mec flu").
  if (base.length > 1 && nicknames[compact]) {
    variants = nicknames[compact].split('|').map((option) => option.split(' '));
  }

  let byNameResults: Scored[] = [];
  for (const queries of variants) {
    if (queries.length === 0) continue;
    byNameResults = byName(index, queries, 0);
    if (byNameResults.length) break;
  }
  // Nada casou por inteiro: aceita uma palavra sem par ("calc num" acha "Métodos Numéricos").
  if (!byNameResults.length && !byCode.length) {
    for (const queries of variants) {
      if (queries.length < 2) continue;
      byNameResults = byName(index, queries, 1);
      if (byNameResults.length) break;
    }
  }

  const seen = new Set<string>();
  return [...byCode, ...byNameResults]
    .sort((a, b) => b.score - a.score || a.item.code.localeCompare(b.item.code))
    .filter(({ item }) => !seen.has(item.code) && Boolean(seen.add(item.code)))
    .slice(0, limit)
    .map(({ item }) => ({ code: item.code, name: item.name }));
}
