import type { PageListItem } from '@/components/page-list';
import { SHOW_FUJAS } from '@/constants/flags';

import { demandsEmail } from './demands';

// O índice do site: tudo o que ele tem, com a frase que explica cada coisa, por público. A área do
// aluno, a do Grêmio e a busca leem estas listas. Para acrescentar uma página, acrescente-a aqui.
// As páginas de texto (public.pages) entram sozinhas.

const page = (href: PageListItem['href'], title: string, description: string): PageListItem => ({
  key: String(href),
  href,
  title,
  description,
});

export const rooms = page(
  '/guide/rooms',
  'Salas e grade',
  'Salas livres agora, a sala de cada turma e um montador de grade.',
);
export const buses = page(
  '/guide/buses',
  'Circulares',
  'As linhas que entram no campus: trajeto, paradas e horário de cada uma.',
);
export const extensionGroups = page(
  '/guide/extension-groups',
  'Grupos de extensão e coletivos',
  'Todos os grupos da Poli, por área, com o site e as redes de cada um.',
);
export const buildings = page(
  '/guide/buildings',
  'Onde fica cada engenharia',
  'O prédio de cada curso e quantos minutos a pé ele fica do Biênio.',
);
export const firstSteps = page(
  '/guide/first-steps',
  'Manual do bixo',
  'Os primeiros passos de quem acabou de entrar na Poli, para ir marcando, e os guias de cada um.',
);
export const sports = page(
  '/guide/sports',
  'Atlética',
  'As modalidades, os próximos jogos, os resultados e como entrar num time.',
);

export const dailyTools: PageListItem[] = [
  page('/menu', 'Cardápio', 'O que tem hoje e na semana nos quatro bandejões.'),
  page('/agenda', 'Agenda', 'Matrícula, provas, feriados e eventos, com aviso no seu calendário.'),
  rooms,
  buses,
  page(
    '/guide/disciplines',
    'Disciplinas',
    'Créditos, ementa e avaliação, e o 1º semestre de cada curso.',
  ),
  ...(SHOW_FUJAS
    ? [page('/fujas', 'Fujas', 'Provas antigas resolvidas, por matéria, para treinar.')]
    : []),
];

export const campusTools: PageListItem[] = [
  extensionGroups,
  sports,
  buildings,
  page(
    '/guide/campus',
    'Campus em 3D',
    'A Cidade Universitária em maquete, com os prédios da Poli e os circulares.',
  ),
];

export const newcomerTools = [firstSteps];

export const voiceTools: PageListItem[] = [
  page(
    '/guide/demands',
    'Demandas',
    demandsEmail
      ? 'Mande ao Grêmio uma proposta, uma demanda ou uma denúncia.'
      : 'Monte uma proposta, uma demanda ou uma denúncia para levar ao Grêmio.',
  ),
  page(
    '/guide/problems',
    'Mapa de problemas',
    'Os problemas do campus marcados no mapa. O registro ainda não está aberto.',
  ),
];

export const unionTools: PageListItem[] = [
  page(
    '/union/transparency',
    'Transparência',
    'Onde o Grêmio vai publicar as contas: receitas, despesas e saldo.',
  ),
  page(
    '/union/projects',
    'Projetos em andamento',
    'O que o Grêmio faz com grupos e empresas, com prazo e andamento.',
  ),
  page(
    '/union/shop',
    'Loja',
    'Ainda não abriu. Enquanto isso, desenhe a camiseta que você queria.',
  ),
];

export const visitorPages: PageListItem[] = [
  page('/union', 'O Grêmio', 'Quem somos, a história desde 1903 e o que o Grêmio faz.'),
  page('/union/alumni', 'Ex-alunos', 'O azulejo da sua turma e a rede de politécnicos formados.'),
  page('/union/partners', 'Parcerias', 'Para empresas e grupos: o que dá para construir juntos.'),
];

export const sitePages: PageListItem[] = [
  page(
    '/guide/about',
    'Sobre o site',
    'Como o site é mantido, o que ele faz com os seus dados e o que falta.',
  ),
  page('/guide/credits', 'Créditos', 'Quem ajudou a fazer o site e de onde vêm os dados.'),
  page(
    '/guide/button-football',
    'Futebol de botão',
    'Um campo em que cada botão abre uma página do site.',
  ),
];

// Páginas de texto (public.pages) que ficam na área do Grêmio; as outras ficam na do aluno. "gremio"
// e "parcerias" viraram telas próprias, e "ingressante" virou o Manual do bixo.
export const unionSlugs = ['projetos', 'servicos', 'representacao', 'jornal', 'contato'];

export const screenSlugs = ['gremio', 'parcerias', 'ingressante'];

export function pageHref(slug: string): PageListItem['href'] {
  if (slug === 'gremio') return '/union';
  if (slug === 'parcerias') return '/union/partners';
  if (slug === 'ingressante') return '/guide/first-steps';
  return unionSlugs.includes(slug)
    ? { pathname: '/union/[slug]', params: { slug } }
    : { pathname: '/guide/[slug]', params: { slug } };
}
