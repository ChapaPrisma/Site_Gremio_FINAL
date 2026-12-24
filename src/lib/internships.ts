import { readCachedJson, writeCachedJson } from './cache';
import { todayInSaoPaulo } from './calendar';
import { supabase } from './supabase';

// Vagas de estágio das empresas parceiras, da tabela public.internships. Só leitura: depois do login,
// a diretoria vai publicar. A inscrição é no site da empresa.

export type Internship = {
  id: number;
  company: string;
  title: string;
  description: string | null;
  courses: string[];
  place: string | null;
  applyUrl: string;
  closesOn: string | null;
};

const cacheKey = 'internships:all';

type Row = Omit<Internship, 'applyUrl' | 'closesOn'> & {
  apply_url: string;
  closes_on: string | null;
};

export async function fetchInternships(): Promise<Internship[]> {
  const { data, error } = await supabase
    .from('internships')
    .select('id, company, title, description, courses, place, apply_url, closes_on')
    .order('created_at', { ascending: false });
  if (error) throw error;
  const internships = (data as Row[]).map(({ apply_url, closes_on, ...row }) => ({
    ...row,
    applyUrl: apply_url,
    closesOn: closes_on,
  }));
  await writeCachedJson(cacheKey, internships);
  return internships;
}

export const readCachedInternships = () => readCachedJson<Internship[]>(cacheKey);

export const openInternships = (list: Internship[], today = todayInSaoPaulo()) =>
  list.filter((item) => item.closesOn === null || item.closesOn >= today);
