import type { Href } from 'expo-router';

import type { SceneName } from '@/art/scenes';
import { SHOW_FUJAS } from '@/constants/flags';

// Manual do bixo (src/app/guide/first-steps.tsx): um passo a passo curto pelas ferramentas do
// site para quem acabou de entrar. Os textos ficam aqui, e não no banco, porque falam das telas
// do próprio site e mudam junto com elas.
//
// Os passos vistos ficam guardados só neste aparelho (storage.ts, pela tela), sem login e sem ir
// para o servidor: é só uma marca para a pessoa saber onde parou.

export type StepLink = { label: string; href: Href };

export type FirstStep = {
  id: string;
  // A cena do assunto, ao lado do passo na tela larga.
  scene: SceneName;
  title: string;
  text: string;
  links: StepLink[];
};

const allSteps: FirstStep[] = [
  {
    id: 'papers',
    scene: 'card',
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
    scene: 'buffet',
    title: 'Veja onde comer',
    text: 'O Cardápio mostra o almoço e o jantar da semana em cada bandejão. A página Bandejões diz onde fica cada um, o horário e como pagar.',
    links: [
      { label: 'Cardápio', href: '/menu' },
      { label: 'Bandejões', href: '/guide/bandejoes' },
    ],
  },
  {
    id: 'rooms',
    scene: 'classroom',
    title: 'Ache a sala de cada aula',
    text: 'Anote da sua grade no JupiterWeb o código, a turma e o horário de cada disciplina, e procure a turma no USPolis.',
    // Quando a tela de Salas existir, troque este link por ela.
    links: [{ label: 'Como achar sua sala', href: '/guide/salas' }],
  },
  {
    id: 'buses',
    scene: 'bus',
    title: 'Chegue de circular',
    text: 'Os circulares ligam o Metrô Butantã ao campus. Veja o trajeto, as paradas e o horário de cada linha.',
    links: [{ label: 'Circulares', href: '/guide/buses' }],
  },
  {
    id: 'dates',
    scene: 'agenda',
    title: 'Anote as datas',
    text: 'A Agenda tem o Calendário Escolar da USP: começo das aulas, feriados e prazos de matrícula. Prazo perdido pode custar a disciplina.',
    links: [{ label: 'Agenda', href: '/agenda' }],
  },
  {
    id: 'study',
    scene: 'library',
    title: 'Estude pelas provas antigas',
    text: 'Os Fujas reúnem provas antigas resolvidas e guias de estudo, por matéria.',
    links: [{ label: 'Fujas', href: '/fujas' }],
  },
  {
    id: 'course',
    scene: 'mechanical',
    title: 'Conheça o seu curso',
    text: 'Cada curso tem uma página com as matérias do primeiro semestre e o centro acadêmico. Depois do Biênio, as aulas vão para o prédio do seu curso.',
    links: [
      { label: 'Cursos e CAs', href: '/guide/cursos' },
      { label: 'Onde fica cada engenharia', href: '/guide/buildings' },
    ],
  },
  {
    id: 'people',
    scene: 'welcome',
    title: 'Vá à Semana de Recepção',
    text: 'É onde você conhece a turma, a Atlética, os grupos de extensão e as tradições da Poli. Não precisa decidir nada na primeira semana.',
    links: [
      { label: 'Semana de recepção', href: '/guide/semana-de-recepcao' },
      { label: 'Grupos de extensão', href: '/guide/extensao' },
      { label: 'Tradições', href: '/guide/tradicoes' },
      { label: 'Bixos e bixetes', href: '/guide/bixos-e-bixetes' },
    ],
  },
];

// Sem o Fuja no ar, o passo de estudar pelas provas antigas não tem para onde levar.
export const firstSteps = allSteps.filter((step) => SHOW_FUJAS || step.id !== 'study');

/**
 * Chave dos passos vistos no armazenamento do aparelho (src/lib/storage.ts). A tela lê e grava;
 * este arquivo não importa o armazenamento, para as contas poderem ser testadas fora do app.
 */
export const seenStepsKey = 'first-steps:seen';

/** Os ids guardados, a partir do texto salvo no aparelho. Texto estranho vira lista vazia. */
export function parseSeenSteps(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const ids: unknown = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Junta o que estava guardado com o que a pessoa marcou antes de a leitura terminar, para um
 * toque logo ao abrir a tela não apagar os passos vistos em outra visita.
 */
export function mergeSeenSteps(stored: string[], touched: string[]): string[] {
  return [...stored, ...touched.filter((id) => !stored.includes(id))];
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
