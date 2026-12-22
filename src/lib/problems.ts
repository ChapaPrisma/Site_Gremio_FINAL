import type { LatLon } from './campus-map';
import { readCachedJson, writeCachedJson } from './cache';
import { supabase } from './supabase';

// Mapa de problemas do campus, da tabela public.campus_problems. Só leitura: registrar e apoiar
// esperam a decisão entre registro anônimo e registro com login. O banco só entrega as colunas
// públicas e esconde os registros descartados pela moderação.

export type ProblemCategory =
  | 'water'
  | 'restroom'
  | 'lighting'
  | 'cleaning'
  | 'structure'
  | 'climate'
  | 'internet'
  | 'accessibility'
  | 'safety'
  | 'other';

export type ProblemStatus = 'open' | 'forwarded' | 'resolved';

export type CampusProblem = {
  id: number;
  category: ProblemCategory;
  body: string;
  position: LatLon;
  status: ProblemStatus;
  supports: number;
  createdAt: string;
};

// Na ordem da legenda. Os nomes são os do site antigo.
export const problemCategories: { id: ProblemCategory; label: string }[] = [
  { id: 'water', label: 'Água e bebedouros' },
  { id: 'restroom', label: 'Banheiros' },
  { id: 'lighting', label: 'Iluminação e energia' },
  { id: 'cleaning', label: 'Limpeza e lixo' },
  { id: 'structure', label: 'Estrutura (goteira, piso, porta)' },
  { id: 'climate', label: 'Calor, ar e ventilação' },
  { id: 'internet', label: 'Wi-Fi e tomadas' },
  { id: 'accessibility', label: 'Acessibilidade' },
  { id: 'safety', label: 'Segurança' },
  { id: 'other', label: 'Outro problema' },
];

export const statusLabels: Record<ProblemStatus, string> = {
  open: 'Aberto',
  forwarded: 'Levado à diretoria',
  resolved: 'Resolvido',
};

const cacheKey = 'campus-problems:all';

type Row = {
  id: number;
  category: ProblemCategory;
  body: string;
  lat: number;
  lon: number;
  status: ProblemStatus;
  supports: number;
  created_at: string;
};

export async function fetchProblems(): Promise<CampusProblem[]> {
  // Colunas uma a uma: a leitura pública é por coluna, e um * pediria colunas sem permissão
  // quando a tabela ganhar alguma.
  const { data, error } = await supabase
    .from('campus_problems')
    .select('id, category, body, lat, lon, status, supports, created_at')
    .order('created_at', { ascending: false })
    .limit(2000);
  if (error) throw error;

  const problems = (data as Row[]).map((row) => ({
    id: row.id,
    category: row.category,
    body: row.body,
    position: [row.lat, row.lon] as const,
    status: row.status,
    supports: row.supports,
    createdAt: row.created_at,
  }));
  await writeCachedJson(cacheKey, problems);
  return problems;
}

export function readCachedProblems(): Promise<CampusProblem[] | null> {
  return readCachedJson<CampusProblem[]>(cacheKey);
}

export function categoryLabel(category: ProblemCategory): string {
  return problemCategories.find((item) => item.id === category)?.label ?? 'Outro problema';
}
