import type { PageListItem } from '@/components/page-list';

// A busca do site: procura no título, na descrição e em palavras que a pessoa usaria, sem ligar para
// acento nem maiúscula. Roda no aparelho, sobre o que já foi baixado: o que se digita não é enviado.

export type SearchEntry = PageListItem & { keywords?: string };

export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase();

// Palavras que levam a uma página sem estar no nome dela. A chave é o endereço da ferramenta ou o slug
// da página de texto.
export const synonyms: Partial<Record<string, string>> = {
  '/menu':
    'bandejão bandejao comida almoço jantar café restaurante RU central física químicas prefeitura',
  '/agenda': 'calendário prova matrícula feriado férias semana de provas datas',
  '/guide/rooms': 'sala livre horário turma aula biênio grade estudar',
  '/guide/buses': 'ônibus onibus circular 8012 8022 8032 busp metrô butantã transporte',
  '/guide/disciplines': 'matéria ementa créditos júpiter jupiterweb optativa requisito',
  '/guide/extension-groups': 'GEX equipe baja foguete drone empresa júnior coletivo extensão',
  '/guide/sports': 'esporte jogo time treino AAAP rateria bichusp interusp campeonato',
  '/guide/buildings': 'mapa prédio civil elétrica mecânica biênio como chegar',
  '/guide/campus': 'mapa maquete CUASO',
  '/guide/first-steps': 'calouro ingressante bixete recepção',
  '/guide/demands': 'reclamação denúncia sugestão ajuda proposta',
  '/guide/problems': 'quebrado lâmpada banheiro manutenção waze',
  '/union/transparency': 'dinheiro contas gastos receita despesa',
  '/union/projects': 'parceria empresa andamento',
  '/union/shop': 'camiseta moletom caneca comprar triedro',
  '/union': 'quem somos história diretoria minerva 1903',
  '/union/alumni': 'formado turma alumni engenheiro formatura azulejo',
  '/union/partners': 'empresa patrocínio vaga estágio emprego apoiar',
  '/guide/about': 'privacidade dados lgpd',
  '/guide/credits': 'colaboradores autores quem fez fonte agradecimento',
  servicos: 'xerox cópia impressão imprimir papelaria lanchonete',
  matricula: 'wifi internet eduroam senha única',
  bolsas: 'dinheiro moradia PAPFE CRUSP permanência',
  documentos: 'carteirinha bilhete único BUSP passe',
  contato: 'sede endereço telefone e-mail falar',
};

// Todas as palavras digitadas precisam aparecer. Quem tem tudo no título vem primeiro. Se nada tem a
// palavra, vale a parecida: "bandeijao" acha o Cardápio.
export function searchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const exact = matching(entries, words, (text, word) => text.includes(word));
  return exact.length > 0 ? exact : matching(entries, words, hasSimilar);
}

function matching(
  entries: SearchEntry[],
  words: string[],
  has: (text: string, word: string) => boolean,
): SearchEntry[] {
  return entries
    .map((entry) => {
      const title = normalize(entry.title);
      const all = `${title} ${normalize(entry.description)} ${normalize(entry.keywords ?? '')}`;
      if (!words.every((word) => has(all, word))) return null;
      const inTitle = words.every((word) => has(title, word));
      return { entry, rank: inTitle ? (title.startsWith(words[0]) ? 0 : 1) : 2 };
    })
    .filter((item) => item !== null)
    .sort((a, b) => a.rank - b.rank)
    .map((item) => item.entry);
}

// Uma palavra do texto, ou o começo dela, a uma letra de distância. Palavra curta não entra: quase tudo
// ficaria parecido com ela.
function hasSimilar(text: string, word: string): boolean {
  if (word.length < 4) return text.includes(word);
  return text.split(/[^a-z0-9]+/).some((other) =>
    [-1, 0, 1].some((extra) => {
      const start = other.slice(0, word.length + extra);
      return start.length === word.length + extra && oneEditApart(start, word);
    }),
  );
}

// Uma letra trocada, a mais ou a menos, ou duas vizinhas invertidas.
function oneEditApart(a: string, b: string): boolean {
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const restA = a.slice(start);
  const restB = b.slice(start);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}
