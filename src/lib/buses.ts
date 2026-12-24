import type { LatLon } from './campus-map';
import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Circulares: as linhas de ônibus que entram na Cidade Universitária (tabela public.bus_lines)
// e a posição ao vivo dos ônibus (Edge Function bus-positions, que consulta o Olho Vivo da
// SPTrans). A tela é src/app/guide/buses.tsx. Ver docs/backend.md (Circulares).

export type LineGroup = 'weekday' | 'weekend' | 'other';

export type BusStop = { name: string; lat: number; lon: number };

export type BusDirection = {
  // Para onde vai, como no letreiro: "Metrô Butantã".
  headsign: string;
  // O trajeto, só no trecho do mapa; um trajeto que sai e volta ao mapa tem mais de um pedaço.
  segments: LatLon[][];
  stops: BusStop[];
};

export type BusLine = {
  id: string;
  name: string;
  group: LineGroup;
  days: string;
  hours: string;
  frequency: string | null;
  summary: string;
  directions: BusDirection[];
  gtfsValidUntil: string | null;
};

// Grupos na ordem da tela. A gratuidade com o BUSP vem do site antigo e ainda não foi conferida.
export const lineGroups: { id: LineGroup; title: string; note: string }[] = [
  {
    id: 'weekday',
    title: 'Circulares de segunda a sexta',
    note: 'Gratuitos com o BUSP [A CONFERIR: gratuidade e quem tem direito]. Os outros passageiros pagam com Bilhete Único.',
  },
  {
    id: 'weekend',
    title: 'Fins de semana, feriados e madrugadas',
    note: 'Também gratuitos com o BUSP [A CONFERIR: gratuidade]. Pelo GTFS da SPTrans, rodam de madrugada, todos os dias [A CONFERIR: o site antigo dizia fins de semana e feriados].',
  },
  {
    id: 'other',
    title: 'Outras linhas que entram no campus',
    note: 'Linhas comuns, pagas com Bilhete Único.',
  },
];

// Paradas na porta de um prédio da Poli (aparecem em destaque na lista de paradas).
const poliStops = new Set([
  'Biênio',
  'Parada Civil',
  'Metalurgia',
  'Mecânica I',
  'Mecânica II',
  'Hidráulica',
]);

export const isPoliStop = (name: string) => poliStops.has(name);

export const servesPoli = (line: BusLine) =>
  line.directions.some((direction) => direction.stops.some((stop) => isPoliStop(stop.name)));

/** Todos os pontos do trajeto de uma linha, para enquadrar no mapa. */
export const linePoints = (line: BusLine): LatLon[] =>
  line.directions.flatMap((direction) => direction.segments.flat());

/** As paradas de uma linha sem repetir lugar (os dois sentidos podem usar a mesma). */
export function uniqueStops(line: BusLine): BusStop[] {
  const seen = new Set<string>();
  return line.directions
    .flatMap((direction) => direction.stops)
    .filter((stop) => {
      const key = `${stop.lat},${stop.lon}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

const cacheKey = 'buses:lines';
const frequenciesKey = 'buses:frequencies';

export async function fetchBusLines(): Promise<BusLine[]> {
  const { data, error } = await supabase
    .from('bus_lines')
    .select(
      'id, name, line_group, position, days, hours, frequency, summary, directions, gtfs_valid_until',
    )
    .order('position');
  if (error) throw error;

  const groupOrder = lineGroups.map((group) => group.id);
  const lines: BusLine[] = data
    .map((row) => ({
      id: row.id,
      name: row.name,
      group: row.line_group as LineGroup,
      days: row.days,
      hours: row.hours,
      frequency: row.frequency,
      summary: row.summary,
      directions: row.directions as BusDirection[],
      gtfsValidUntil: row.gtfs_valid_until,
    }))
    .sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));
  await writeItem(cacheKey, JSON.stringify(lines));
  return lines;
}

// A última cópia guardada: abre a tela na hora e serve quando não há internet.
export async function readCachedBusLines(): Promise<BusLine[] | null> {
  const saved = await readItem(cacheKey);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as BusLine[];
  } catch {
    return null;
  }
}

export type BusFrequency = Pick<BusLine, 'id' | 'name' | 'frequency'>;

// Só o nome e o intervalo dos circulares, para o Início: a busca completa traz os trajetos.
export async function fetchBusFrequencies(): Promise<BusFrequency[]> {
  const { data, error } = await supabase
    .from('bus_lines')
    .select('id, name, frequency')
    .eq('line_group', 'weekday')
    .order('position');
  if (error) throw error;
  await writeItem(frequenciesKey, JSON.stringify(data));
  return data;
}

export async function readCachedBusFrequencies(): Promise<BusFrequency[] | null> {
  const saved = await readItem(frequenciesKey);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as BusFrequency[];
  } catch {
    return null;
  }
}

export type BusVehicle = {
  lat: number;
  lon: number;
  accessible: boolean;
  // Quando a SPTrans recebeu a posição (ISO 8601).
  reportedAt: string;
};

export type BusPositions =
  | { ok: true; fetchedAt: string; lines: Record<string, BusVehicle[]> }
  | { ok: false; motivo: string };

// Posição com mais de 3 minutos não é "ao vivo": o ônibus pode estar parado na garagem ou o
// rastreador desligado.
const staleMs = 3 * 60_000;

/**
 * Onde estão os ônibus agora. Nunca lança erro: falha de rede, função fora do ar ou posições
 * velhas viram { ok: false, motivo }, e a tela só avisa que o ao vivo não está funcionando.
 */
export async function fetchBusPositions(now = Date.now()): Promise<BusPositions> {
  try {
    const { data, error } = await supabase.functions.invoke<BusPositions>('bus-positions', {
      method: 'GET',
    });
    if (error || !data) return { ok: false, motivo: 'sem-resposta' };
    if (!data.ok) return data;
    const lines: Record<string, BusVehicle[]> = {};
    let total = 0;
    for (const [id, vehicles] of Object.entries(data.lines ?? {})) {
      lines[id] = vehicles.filter(
        (v) =>
          Number.isFinite(v.lat) &&
          Number.isFinite(v.lon) &&
          !(now - Date.parse(v.reportedAt) > staleMs),
      );
      total += vehicles.length;
    }
    const fresh = Object.values(lines).reduce((sum, vehicles) => sum + vehicles.length, 0);
    if (total > 0 && fresh === 0) return { ok: false, motivo: 'posicoes-antigas' };
    return { ok: true, fetchedAt: data.fetchedAt, lines };
  } catch {
    return { ok: false, motivo: 'sem-resposta' };
  }
}

/** "agora", "há 2 min": há quanto tempo a SPTrans recebeu a posição. */
export function ageLabel(reportedAt: string, now = Date.now()) {
  const minutes = Math.round((now - Date.parse(reportedAt)) / 60_000);
  return minutes < 1 || Number.isNaN(minutes) ? 'agora' : `há ${minutes} min`;
}
