import { SHOW_FUJAS } from '@/constants/flags';

import { supabase } from './supabase';

export type Feature = {
  id: number;
  category: string;
  title: string;
  note: string | null;
  status: FeatureStatus;
  // A página do site em que ela mora.
  href: string | null;
};

export type FeatureStatus = 'ready' | 'partial' | 'login' | 'review';

export const featureStatusLabels: Record<FeatureStatus, string> = {
  ready: 'Pronta',
  partial: 'No ar, incompleta',
  login: 'Espera o login',
  review: 'Em avaliação',
};

export type FeatureGroup = { category: string; features: Feature[] };

// Lê a lista de funcionalidades e agrupa por categoria, na ordem definida no banco.
// Fica fora das telas para que site e app usem a mesma lógica.
export async function fetchFeatureGroups(): Promise<FeatureGroup[]> {
  const { data, error } = await supabase
    .from('features')
    .select('id, category, title, note, status, href')
    .order('category_position')
    .order('position');

  if (error) throw error;

  const groups: FeatureGroup[] = [];
  for (const row of data) {
    if (!SHOW_FUJAS && row.title === 'Fujas') continue;
    let group = groups.at(-1);
    if (!group || group.category !== row.category) {
      group = { category: row.category, features: [] };
      groups.push(group);
    }
    group.features.push({
      id: row.id,
      category: row.category,
      title: row.title,
      note: row.note,
      status: row.status as FeatureStatus,
      href: row.href,
    });
  }
  return groups;
}
