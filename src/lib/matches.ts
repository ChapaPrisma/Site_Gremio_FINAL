import { readCachedJson, writeCachedJson } from './cache';
import { supabase } from './supabase';

// Os jogos da Poli, da tabela public.matches. Só leitura: depois do login, a Atlética vai lançar.

export type Match = {
  id: number;
  sport: string;
  competition: string | null;
  opponent: string;
  // Data e hora ISO, em UTC.
  startsAt: string;
  venue: string | null;
  score: { poli: number; opponent: number } | null;
  streamUrl: string | null;
};

const cacheKey = 'matches:all';

type Row = {
  id: number;
  sport: string;
  competition: string | null;
  opponent: string;
  starts_at: string;
  venue: string | null;
  poli_score: number | null;
  opponent_score: number | null;
  stream_url: string | null;
};

export async function fetchMatches(): Promise<Match[]> {
  const { data, error } = await supabase
    .from('matches')
    .select(
      'id, sport, competition, opponent, starts_at, venue, poli_score, opponent_score, stream_url',
    )
    .order('starts_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  const matches = (data as Row[]).map((row) => ({
    id: row.id,
    sport: row.sport,
    competition: row.competition,
    opponent: row.opponent,
    startsAt: row.starts_at,
    venue: row.venue,
    score:
      row.poli_score === null || row.opponent_score === null
        ? null
        : { poli: row.poli_score, opponent: row.opponent_score },
    streamUrl: row.stream_url,
  }));
  await writeCachedJson(cacheKey, matches);
  return matches;
}

export const readCachedMatches = () => readCachedJson<Match[]>(cacheKey);

// Os que ainda não têm placar e não ficaram para trás há mais de três horas, do mais próximo ao mais
// distante; e os que já têm, do mais recente ao mais antigo.
export function splitMatches(matches: Match[], now = Date.now()) {
  const time = (match: Match) => Date.parse(match.startsAt);
  return {
    next: matches
      .filter((match) => !match.score && time(match) > now - 3 * 3_600_000)
      .sort((a, b) => time(a) - time(b)),
    results: matches.filter((match) => match.score).sort((a, b) => time(b) - time(a)),
  };
}

export const kickoff = (startsAt: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(startsAt));

// [A CONFERIR] com a Atlética: as modalidades vêm da página do BichUSP do site antigo.
export const sports = [
  'Atletismo',
  'Basquete',
  'Futebol',
  'Futsal',
  'Handebol',
  'Jiu-jítsu',
  'Judô',
  'Natação',
  'Rúgbi',
  'Softbol',
  'Tênis',
  'Tênis de mesa',
  'Vôlei',
  'Xadrez',
];
