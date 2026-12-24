import { ContentPageScreen } from '@/components/content-page';
import { pageMetadata } from '@/components/page-head';
import { fetchPages, findPage, type ContentPage } from '@/lib/pages';
import { unionSlugs } from '@/lib/tools';

// Uma página de texto da área do Grêmio (projetos, serviços, representação, jornal, contato). A
// tela está em src/components/content-page.tsx; o build, como em src/app/guide/[slug].tsx.

let pagesForBuild: Promise<ContentPage[]> | undefined;
const loadPagesForBuild = () => (pagesForBuild ??= fetchPages());

export async function generateStaticParams() {
  const pages = await loadPagesForBuild();
  return pages.filter((page) => unionSlugs.includes(page.slug)).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(_request: unknown, params: Record<string, unknown>) {
  const page = findPage(await loadPagesForBuild(), String(params.slug));
  return page ? pageMetadata(page) : null;
}

export default function UnionPageScreen() {
  return <ContentPageScreen area={{ href: '/union', label: 'O Grêmio' }} />;
}
