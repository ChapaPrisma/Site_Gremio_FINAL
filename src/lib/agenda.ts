import type { CalendarEvent } from './calendar';
import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Datas da Agenda, da tabela public.events. Aqui só se busca e se guarda a cópia no aparelho;
// a grade do mês, a lista, os filtros e o .ics estão em src/lib/calendar.ts.
// Busca todas as datas de uma vez: são poucas dezenas por ano. Quando passarem de algumas
// centenas, vale buscar só a partir do ano anterior.

const cacheKey = 'agenda:events';

export async function fetchEvents(): Promise<CalendarEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select('id, track, title, starts_on, ends_on, important, note, source_name, source_url')
    .order('starts_on')
    .order('id');

  if (error) throw error;

  const events = data.map((row) => ({
    id: row.id,
    track: row.track,
    title: row.title,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    important: row.important,
    note: row.note,
    sourceName: row.source_name,
    sourceUrl: row.source_url,
  }));
  await writeItem(cacheKey, JSON.stringify(events));
  return events;
}

// A última cópia guardada: abre a agenda na hora e serve quando não há internet.
export async function readCachedEvents(): Promise<CalendarEvent[] | null> {
  const saved = await readItem(cacheKey);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as CalendarEvent[];
  } catch {
    return null;
  }
}
