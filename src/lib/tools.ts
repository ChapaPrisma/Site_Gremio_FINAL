import type { PageListItem } from '@/components/page-list';

import { demandsEmail } from './demands';

// As ferramentas do site, com a frase que explica cada uma. O Guia mostra todas; o Início, só as de
// uso diário. Para acrescentar uma, acrescente-a aqui. As páginas de texto (public.pages) entram
// sozinhas no Guia.

export const rooms: PageListItem = {
  key: 'rooms',
  href: '/guide/rooms',
  title: 'Salas e grade',
  description: 'Salas livres agora, a sala de cada turma e um montador de grade.',
};
export const buses: PageListItem = {
  key: 'buses',
  href: '/guide/buses',
  title: 'Circulares',
  description: 'As linhas que entram no campus: trajeto, paradas e horário de cada uma.',
};
const disciplines: PageListItem = {
  key: 'disciplines',
  href: '/guide/disciplines',
  title: 'Disciplinas',
  description: 'Créditos, ementa e avaliação, e o 1º semestre de cada curso.',
};
export const extensionGroups: PageListItem = {
  key: 'extension-groups',
  href: '/guide/extension-groups',
  title: 'Grupos de extensão e coletivos',
  description: 'Todos os grupos da Poli, por área, com o site e as redes de cada um.',
};
export const buildings: PageListItem = {
  key: 'buildings',
  href: '/guide/buildings',
  title: 'Onde fica cada engenharia',
  description: 'O prédio de cada curso e quantos minutos a pé ele fica do Biênio.',
};
const campus: PageListItem = {
  key: 'campus',
  href: '/guide/campus',
  title: 'Campus em 3D',
  description: 'A Cidade Universitária em maquete, com os prédios da Poli e os circulares.',
};
export const firstSteps: PageListItem = {
  key: 'first-steps',
  href: '/guide/first-steps',
  title: 'Manual do bixo',
  description: 'Os primeiros passos de quem acabou de entrar na Poli, para ir marcando.',
};

export const homeTools = [rooms, buses, disciplines, extensionGroups, firstSteps, campus];

export const dailyTools = [rooms, buses, disciplines, extensionGroups, buildings, campus];

export const newcomerTools = [firstSteps];

export const unionTools: PageListItem[] = [
  {
    key: 'demands',
    href: '/guide/demands',
    title: 'Demandas',
    description: demandsEmail
      ? 'Mande ao Grêmio uma proposta, uma demanda ou uma denúncia.'
      : 'Para mandar ao Grêmio uma proposta, uma demanda ou uma denúncia. O envio ainda não funciona.',
  },
  {
    key: 'problems',
    href: '/guide/problems',
    title: 'Mapa de problemas',
    description: 'Os problemas do campus marcados no mapa. O registro ainda não está aberto.',
  },
  {
    key: 'transparency',
    href: '/guide/transparency',
    title: 'Transparência',
    description: 'Onde o Grêmio vai publicar as contas: receitas, despesas e saldo.',
  },
  {
    key: 'projects',
    href: '/guide/projects',
    title: 'Projetos com grupos e empresas',
    description: 'O que o Grêmio faz com grupos e empresas, com prazo e andamento.',
  },
];
