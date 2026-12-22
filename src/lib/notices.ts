import { readCachedJson, writeCachedJson } from './cache';
import { todayInSaoPaulo } from './calendar';
import { supabase } from './supabase';

// Avisos do Início, da tabela public.notices. Só leitura: depois do login, a diretoria do Grêmio
// vai escrever. Vencido é o aviso cujo último dia (validUntil) já passou em São Paulo.

export type Notice = {
  id: number;
  title: string;
  body: string | null;
  // https://... ou uma página do site (/agenda).
  linkUrl: string | null;
  validUntil: string | null;
};

const cacheKey = 'notices:all';

type Row = {
  id: number;
  title: string;
  body: string | null;
  link_url: string | null;
  valid_until: string | null;
};

export async function fetchNotices(): Promise<Notice[]> {
  const { data, error } = await supabase
    .from('notices')
    .select('id, title, body, link_url, valid_until')
    .order('created_at', { ascending: false });
  if (error) throw error;

  const notices = (data as Row[]).map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    linkUrl: row.link_url,
    validUntil: row.valid_until,
  }));
  await writeCachedJson(cacheKey, notices);
  return notices;
}

export function readCachedNotices(): Promise<Notice[] | null> {
  return readCachedJson<Notice[]>(cacheKey);
}

export function activeNotices(notices: Notice[], today = todayInSaoPaulo()): Notice[] {
  return notices.filter((notice) => !notice.validUntil || notice.validUntil >= today);
}
