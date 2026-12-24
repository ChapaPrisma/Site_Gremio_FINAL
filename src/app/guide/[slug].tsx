import { ContentPageScreen } from '@/components/content-page';
import { pageMetadata } from '@/components/page-head';
import { fetchPages, findPage, type ContentPage } from '@/lib/pages';

// Uma página de texto da área do aluno. A tela está em src/components/content-page.tsx.

// No build do site, uma busca só serve a lista de páginas e os metadados de todas.
let pagesForBuild: Promise<ContentPage[]> | undefined;
const loadPagesForBuild = () => (pagesForBuild ??= fetchPages());

// Gera um HTML por página no build, com título e descrição, para buscadores e prévias de
// link. Página criada no banco depois do build abre pelo app e pela navegação do site, e
// ganha o próprio HTML no build seguinte (a cada merge na main). As que mudaram para a área do
// Grêmio continuam aqui: o endereço antigo leva ao novo.
export async function generateStaticParams() {
  const pages = await loadPagesForBuild();
  return pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata(_request: unknown, params: Record<string, unknown>) {
  const page = findPage(await loadPagesForBuild(), String(params.slug));
  return page ? pageMetadata(page) : null;
}

export default function GuidePageScreen() {
  return <ContentPageScreen area={{ href: '/guide', label: 'Aluno' }} />;
}
