import type { PageListItem } from '@/components/page-list';

// A busca do site: procura no título, na descrição e em palavras que a pessoa usaria, sem ligar para
// acento nem maiúscula. Roda no aparelho, sobre o que já foi baixado: o que se digita não é enviado.

export type SearchEntry = PageListItem & { keywords?: string };

export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase();

// Palavras que levam a uma página sem estar no nome dela.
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
  '/guide/about': 'privacidade dados créditos quem fez',
};

// Todas as palavras digitadas precisam aparecer. Quem tem tudo no título vem primeiro.
export function searchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return entries
    .map((entry) => {
      const title = normalize(entry.title);
      const all = `${title} ${normalize(entry.description)} ${normalize(entry.keywords ?? '')}`;
      if (!words.every((word) => all.includes(word))) return null;
      const inTitle = words.every((word) => title.includes(word));
      return { entry, rank: inTitle ? (title.startsWith(words[0]) ? 0 : 1) : 2 };
    })
    .filter((item) => item !== null)
    .sort((a, b) => a.rank - b.rank)
    .map((item) => item.entry);
}
