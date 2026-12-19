import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Páginas de conteúdo (guia do ingressante, tradições, contato...), da tabela public.pages.
// Busca todas de uma vez: são poucas e curtas, e assim uma visita guarda o guia inteiro no
// aparelho, para ler sem internet. Quando passarem de algumas centenas, vale buscar uma a uma.

export type ContentPage = {
  slug: string;
  parentSlug: string | null;
  title: string;
  description: string;
  // Markdown; ver src/lib/markdown.ts.
  body: string;
  // Última edição do texto (ISO 8601).
  updatedAt: string;
};

const cacheKey = 'pages:all';

// Todas as páginas, já na ordem de exibição entre irmãs.
export async function fetchPages(): Promise<ContentPage[]> {
  const { data, error } = await supabase
    .from('pages')
    .select('slug, parent_slug, title, description, body, updated_at')
    .order('position')
    .order('title');

  if (error) throw error;

  const pages = data.map((row) => ({
    slug: row.slug,
    parentSlug: row.parent_slug,
    title: row.title,
    description: row.description,
    body: row.body,
    updatedAt: row.updated_at,
  }));
  await writeItem(cacheKey, JSON.stringify(pages));
  return pages;
}

export async function readCachedPages(): Promise<ContentPage[] | null> {
  const saved = await readItem(cacheKey);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as ContentPage[];
  } catch {
    return null;
  }
}

export function findPage(pages: ContentPage[], slug: string): ContentPage | undefined {
  return pages.find((page) => page.slug === slug);
}

// As páginas logo abaixo de uma página; com null, as da primeira tela do guia.
export function childrenOf(pages: ContentPage[], slug: string | null): ContentPage[] {
  return pages.filter((page) => page.parentSlug === slug);
}
