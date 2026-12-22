import { readCachedJson, writeCachedJson } from './cache';
import { supabase } from './supabase';

// Grupos de extensão e coletivos da Poli, da tabela public.extension_groups. Busca todos de uma
// vez (são poucas dezenas) e guarda uma cópia no aparelho. Depois do login, cada grupo vai editar
// a própria linha (ver supabase/migrations/*_create_extension_groups.sql).

export type GroupLink = { label: 'Site' | 'Instagram' | 'YouTube'; url: string };

export type ExtensionGroup = {
  slug: string;
  name: string;
  area: string;
  summary: string;
  links: GroupLink[];
};

export type GroupArea = { area: string; groups: ExtensionGroup[] };

const cacheKey = 'extension-groups:all';

type Row = {
  slug: string;
  name: string;
  area: string;
  summary: string;
  site_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
};

export function toGroup(row: Row): ExtensionGroup {
  const links: GroupLink[] = [];
  if (row.site_url) links.push({ label: 'Site', url: row.site_url });
  if (row.instagram_url) links.push({ label: 'Instagram', url: row.instagram_url });
  if (row.youtube_url) links.push({ label: 'YouTube', url: row.youtube_url });
  return { slug: row.slug, name: row.name, area: row.area, summary: row.summary, links };
}

export async function fetchExtensionGroups(): Promise<ExtensionGroup[]> {
  const { data, error } = await supabase
    .from('extension_groups')
    .select('slug, name, area, summary, site_url, instagram_url, youtube_url');
  if (error) throw error;
  const groups = (data as Row[]).map(toGroup);
  await writeCachedJson(cacheKey, groups);
  return groups;
}

export function readCachedExtensionGroups(): Promise<ExtensionGroup[] | null> {
  return readCachedJson<ExtensionGroup[]>(cacheKey);
}

const byName = (a: string, b: string) => a.localeCompare(b, 'pt-BR');

// Áreas em ordem alfabética e, em cada uma, os grupos em ordem alfabética. Sem coluna de ordem:
// um grupo novo entra no lugar certo sem ninguém precisar escolher a posição.
export function groupByArea(groups: ExtensionGroup[]): GroupArea[] {
  const areas = [...new Set(groups.map((group) => group.area))].sort(byName);
  return areas.map((area) => ({
    area,
    groups: groups.filter((group) => group.area === area).sort((a, b) => byName(a.name, b.name)),
  }));
}
