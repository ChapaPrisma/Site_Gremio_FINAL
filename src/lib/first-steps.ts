import type { Href } from 'expo-router';

import { readItem, writeItem } from './storage';

// Manual do bixo (src/app/guide/first-steps.tsx): um passo a passo curto pelas ferramentas do
// site para quem acabou de entrar. Os textos ficam aqui, e não no banco, porque falam das telas
// do próprio site e mudam junto com elas.
//
// Os passos vistos ficam guardados só neste aparelho (storage.ts), sem login e sem ir para o
// servidor: é só uma marca para a pessoa saber onde parou.

export type StepLink = { label: string; href: Href };

export type FirstStep = {
  id: string;
  title: string;
  text: string;
  links: StepLink[];
};

export const firstSteps: FirstStep[] = [
  {
    id: 'papers',
    title: 'Resolva a papelada',
    text: 'Matrícula, Senha Única, carteirinha, Bilhete Único, BUSP e bolsas. Peça a carteirinha logo: ela demora.',
    links: [
      { label: 'Matrícula e grade horária', href: '/guide/matricula' },
      { label: 'BUSP, Bilhete Único e carteirinha', href: '/guide/documentos' },
      { label: 'Bolsas e auxílios', href: '/guide/bolsas' },
    ],
  },
  {
    id: 'food',
    title: 'Veja onde comer',
    text: 'O Cardápio mostra o almoço e o jantar da semana em cada bandejão. A página Bandejões diz onde fica cada um, o horário e como pagar.',
    links: [
      { label: 'Cardápio', href: '/menu' },
      { label: 'Bandejões', href: '/guide/bandejoes' },
    ],
  },
  {
    id: 'rooms',
    title: 'Ache a sala de cada aula',
    text: 'Anote da sua grade no JupiterWeb o código, a turma e o horário de cada disciplina, e procure a turma no USPolis.',
    // Quando a tela de Salas existir, troque este link por ela.
    links: [{ label: 'Como achar sua sala', href: '/guide/salas' }],
  },
  {
    id: 'buses',
    title: 'Chegue de circular',
    text: 'Os circulares ligam o Metrô Butantã ao campus. Veja o trajeto, as paradas e onde está cada ônibus agora.',
    links: [{ label: 'Circulares', href: '/guide/buses' }],
  },
  {
    id: 'dates',
    title: 'Anote as datas',
    text: 'A Agenda tem o Calendário Escolar da USP: começo das aulas, feriados e prazos de matrícula. Prazo perdido pode custar a disciplina.',
    links: [{ label: 'Agenda', href: '/agenda' }],
  },
  {
    id: 'study',
    title: 'Estude pelas provas antigas',
    text: 'Os Fujas reúnem provas antigas resolvidas e guias de estudo, por matéria.',
    links: [{ label: 'Fujas', href: '/fujas' }],
  },
  {
    id: 'course',
    title: 'Conheça o seu curso',
    text: 'Cada curso tem uma página com as matérias do primeiro semestre e o centro acadêmico. Depois do Biênio, as aulas vão para o prédio do seu curso.',
    links: [
      { label: 'Cursos e CAs', href: '/guide/cursos' },
      { label: 'Onde fica cada engenharia', href: '/guide/buildings' },
    ],
  },
  {
    id: 'people',
    title: 'Vá à Semana de Recepção',
    text: 'É onde você conhece a turma, a Atlética, os grupos de extensão e as tradições da Poli. Não precisa decidir nada na primeira semana.',
    links: [
      { label: 'Semana de recepção', href: '/guide/semana-de-recepcao' },
      { label: 'Grupos de extensão', href: '/guide/extensao' },
      { label: 'Tradições', href: '/guide/tradicoes' },
    ],
  },
];

const storageKey = 'first-steps:seen';

/** Os ids dos passos já vistos neste aparelho. */
export async function readSeenSteps(): Promise<string[]> {
  const raw = await readItem(storageKey);
  if (!raw) return [];
  try {
    const ids: unknown = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveSeenSteps(ids: string[]): Promise<void> {
  return writeItem(storageKey, JSON.stringify(ids));
}

/** Marca (seen = true) ou desmarca um passo, sem repetir ids. */
export function markStep(ids: string[], id: string, seen: boolean): string[] {
  const rest = ids.filter((other) => other !== id);
  return seen ? [...rest, id] : rest;
}

/** "3 de 8 passos vistos neste aparelho." */
export function progressLabel(ids: string[]): string {
  const total = firstSteps.length;
  const seen = firstSteps.filter((step) => ids.includes(step.id)).length;
  if (seen === total) return `Você viu os ${total} passos.`;
  return `${seen} de ${total} passos vistos neste aparelho.`;
}
