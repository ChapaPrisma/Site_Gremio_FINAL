import type { CalendarEvent } from './calendar';
import { courses } from './class-tiles';
import type { ExtensionGroup } from './extension-groups';

// O que dá para acompanhar na Agenda: o calendário da USP, as provas, os centros acadêmicos, a
// Atlética, os grupos de extensão e as palestras. A lista de trilhas é a do site antigo. O id de uma
// trilha é o texto de public.events.track: para uma data nova aparecer nela, basta cadastrar o evento
// com esse texto. Trilha sem data já pode ser marcada, e as datas chegam depois.

export type TrackKind = 'usp' | 'exams' | 'centers' | 'atletica' | 'groups' | 'talks';

export type Track = {
  id: string;
  name: string;
  // O nome por extenso ou o que entra na trilha.
  detail?: string;
  kind: TrackKind;
  // A marca que aparece no calendário (src/art/track-marks.ts).
  mark: string;
};

export const trackKinds: { kind: TrackKind; name: string; detail: string }[] = [
  { kind: 'usp', name: 'Calendário da USP', detail: 'Aulas, feriados e prazos de matrícula.' },
  { kind: 'exams', name: 'Provas', detail: 'As semanas de prova de cada engenharia.' },
  { kind: 'centers', name: 'Centros acadêmicos', detail: 'Eventos e semanas de cada CA.' },
  { kind: 'atletica', name: 'Atlética', detail: 'Eventos e jogos, por modalidade.' },
  { kind: 'groups', name: 'Grupos de extensão', detail: 'O processo seletivo de cada grupo.' },
  { kind: 'talks', name: 'Palestras', detail: 'Aulas Magnas e palestras com os grupos.' },
];

export const centers: { short: string; name: string }[] = [
  { short: 'CEC', name: 'Centro Acadêmico de Engenharia Civil Prof. Milton Vargas' },
  { short: 'CAEA', name: 'Centro Acadêmico de Engenharia Ambiental' },
  { short: 'CEE', name: 'Centro Acadêmico de Engenharia Elétrica e de Computação' },
  { short: 'CAM', name: 'Centro Acadêmico de Mecânica e Mecatrônica' },
  { short: 'CEN', name: 'Centro Acadêmico de Engenharia Naval' },
  { short: 'CAEP', name: 'Centro Acadêmico de Engenharia de Produção' },
  { short: 'AEQ', name: 'Associação da Engenharia Química' },
  { short: 'CMR', name: 'Centro Moraes Rêgo' },
];

// Como estavam na página de modalidades da Atlética em dezembro de 2026, segundo o site antigo.
const sports =
  'Atletismo, Badminton, Basquete Feminino, Basquete Masculino, Beach Tennis, Beisebol, Boxe, Calistenia, E-Sports (Plague), Futebol Americano Masculino, Futebol Feminino, Futebol Masculino, Futevôlei, Futsal Feminino, Futsal Masculino, Handebol Feminino, Handebol Masculino, Jiu-Jitsu, Judô, Karatê, Kung Fu, Natação, Polo Aquático, Rateria, Remo, Rugby Feminino, Rugby Masculino, Skate, Softbol, Taekwondo, Tênis, Tênis de Mesa, Voleibol de Areia, Voleibol Feminino, Voleibol Masculino, Xadrez'.split(
    ', ',
  );

const track = (kind: TrackKind, mark: string, id: string, detail?: string): Track => ({
  id,
  name: id,
  detail,
  kind,
  mark,
});

const fixedTracks: Track[] = [
  track('usp', 'poli-blue', 'Aulas, feriados e recessos'),
  track('usp', 'poli-brick', 'Matrícula e prazos no Júpiter'),
  track('usp', 'poli-green', 'Ingressantes pela Fuvest'),
  ...courses.map(({ name }) => track('exams', 'poli-yellow', `Provas: ${name}`)),
  ...centers.map(({ short, name }) => track('centers', short.toLowerCase(), short, name)),
  track(
    'atletica',
    'atletica',
    'Eventos da Atlética',
    'Dia da Atlética, Copa Bixo, Copa AAAP, Zodíaco, Rato do Ano',
  ),
  ...sports.map((name) => track('atletica', 'atletica', name)),
  track('talks', 'gremio', 'Aulas Magnas'),
  track('talks', 'gremio', 'Palestras com os grupos de extensão'),
];

/** Todas as trilhas. Os grupos vêm do banco; uma trilha que só existe nas datas entra na USP. */
export function allTracks(
  groups: readonly Pick<ExtensionGroup, 'slug' | 'name'>[],
  events: readonly Pick<CalendarEvent, 'track'>[],
): Track[] {
  const known = [
    ...fixedTracks,
    ...groups.map(({ slug, name }) => track('groups', `group:${slug}`, name)),
  ];
  const ids = new Set(known.map(({ id }) => id));
  const others = [...new Set(events.map((event) => event.track))].filter((id) => !ids.has(id));
  return [...known, ...others.map((id) => track('usp', 'poli-blue', id))];
}

// ---------- o que a pessoa acompanha ----------

// important: o logo no dia e alarme no calendário do celular. discreet: só um ponto no dia.
export type Level = 'important' | 'discreet';
export type Following = {
  levels: Record<string, Level>;
  // Mostra também o que não se acompanha.
  showAll: boolean;
};

export const defaultFollowing: Following = {
  levels: {
    'Aulas, feriados e recessos': 'important',
    'Matrícula e prazos no Júpiter': 'discreet',
  },
  showAll: false,
};

export function withLevel(following: Following, id: string, level: Level | null): Following {
  const { [id]: _, ...levels } = following.levels;
  return { ...following, levels: level ? { ...levels, [id]: level } : levels };
}

/** As datas com "importante" no sentido da pessoa: o que ela marcou, e não o que diz o banco. */
export const eventsFor = (events: CalendarEvent[], { levels, showAll }: Following) =>
  events
    .filter((event) => showAll || levels[event.track])
    .map((event) => ({ ...event, important: levels[event.track] === 'important' }));
