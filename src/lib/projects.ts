import { readCachedJson, writeCachedJson } from './cache';
import { supabase } from './supabase';

// Projetos do Grêmio com grupos de extensão e parcerias com empresas, das tabelas public.projects
// e public.project_updates. Só leitura: depois do login, a diretoria do Grêmio vai lançar.

export type ProjectStatus = 'planned' | 'in_progress' | 'done';
export type PartnerKind = 'extension_group' | 'company';

export type ProjectUpdate = { id: number; postedOn: string; body: string };

export type Project = {
  id: number;
  partnerKind: PartnerKind;
  partnerName: string | null;
  title: string;
  description: string;
  startsOn: string | null;
  expectedEndOn: string | null;
  status: ProjectStatus;
  // Mais recentes primeiro.
  updates: ProjectUpdate[];
};

export const statusLabels: Record<ProjectStatus, string> = {
  planned: 'Planejado',
  in_progress: 'Em andamento',
  done: 'Concluído',
};

const cacheKey = 'projects:all';

type Row = {
  id: number;
  partner_kind: PartnerKind;
  partner_name: string | null;
  title: string;
  description: string;
  starts_on: string | null;
  expected_end_on: string | null;
  status: ProjectStatus;
  project_updates: { id: number; posted_on: string; body: string }[];
};

export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, partner_kind, partner_name, title, description, starts_on, expected_end_on, status, project_updates(id, posted_on, body)',
    )
    .order('starts_on', { ascending: true, nullsFirst: false })
    .order('id');
  if (error) throw error;

  const projects = (data as Row[]).map((row) => ({
    id: row.id,
    partnerKind: row.partner_kind,
    partnerName: row.partner_name,
    title: row.title,
    description: row.description,
    startsOn: row.starts_on,
    expectedEndOn: row.expected_end_on,
    status: row.status,
    updates: row.project_updates
      .map((update) => ({ id: update.id, postedOn: update.posted_on, body: update.body }))
      .sort((a, b) => b.postedOn.localeCompare(a.postedOn) || b.id - a.id),
  }));
  await writeCachedJson(cacheKey, projects);
  return projects;
}

export function readCachedProjects(): Promise<Project[] | null> {
  return readCachedJson<Project[]>(cacheKey);
}

// Quanto do prazo já passou, de 0 a 1, num dia AAAA-MM-DD. Sem as duas datas, null.
export function deadlineProgress(project: Project, today: string): number | null {
  const { startsOn, expectedEndOn } = project;
  if (!startsOn || !expectedEndOn) return null;
  const day = (date: string) => Date.parse(`${date}T12:00:00Z`) / 86_400_000;
  const total = day(expectedEndOn) - day(startsOn) + 1;
  const passed = day(today) - day(startsOn) + 1;
  return Math.min(1, Math.max(0, passed / total));
}
