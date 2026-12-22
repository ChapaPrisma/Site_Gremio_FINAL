import { Link, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator } from 'react-native';

import { Markdown } from '@/components/markdown';
import { PageHead, pageMetadata } from '@/components/page-head';
import { guideItems, PageList } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { ServicesMap } from '@/components/services-map';
import { ThemedText } from '@/components/themed-text';
import { useCachedData } from '@/hooks/use-cached-data';
import { childrenOf, fetchPages, findPage, readCachedPages, type ContentPage } from '@/lib/pages';

// Tela provisória de uma página do guia: texto, páginas de baixo e link para a de cima.
// Os textos vêm de public.pages; a lógica está em src/lib/pages.ts e src/lib/markdown.ts.

// No build do site, uma busca só serve a lista de páginas e os metadados de todas.
let pagesForBuild: Promise<ContentPage[]> | undefined;
const loadPagesForBuild = () => (pagesForBuild ??= fetchPages());

// Gera um HTML por página no build, com título e descrição, para buscadores e prévias de
// link. Página criada no banco depois do build abre pelo app e pela navegação do site, e
// ganha o próprio HTML no build seguinte (a cada merge na main).
export async function generateStaticParams() {
  const pages = await loadPagesForBuild();
  return pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata(_request: unknown, params: Record<string, unknown>) {
  const page = findPage(await loadPagesForBuild(), String(params.slug));
  return page ? pageMetadata(page) : null;
}

export default function GuidePageScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const state = useCachedData(fetchPages, readCachedPages);

  const pages = state.status === 'ready' ? state.data : [];
  const page = findPage(pages, slug);
  const parent = page?.parentSlug ? findPage(pages, page.parentSlug) : undefined;

  return (
    <Screen>
      <PageHead title={page?.title ?? 'Guia'} />

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar esta página. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && !page && (
        <>
          <ThemedText type="title" role="heading" aria-level={1}>
            Página não encontrada
          </ThemedText>
          <ThemedText>
            Esta página não existe ou foi removida.{' '}
            <Link href="/guide">
              <ThemedText type="linkPrimary">Ver o guia</ThemedText>
            </Link>
          </ThemedText>
        </>
      )}

      {page && (
        <>
          {parent ? (
            <Link href={{ pathname: '/guide/[slug]', params: { slug: parent.slug } }}>
              <ThemedText type="linkPrimary">← {parent.title}</ThemedText>
            </Link>
          ) : (
            <Link href="/guide">
              <ThemedText type="linkPrimary">← Guia</ThemedText>
            </Link>
          )}
          <ThemedText type="title" role="heading" aria-level={1}>
            {page.title}
          </ThemedText>
          {state.status === 'ready' && state.offline && (
            <ThemedText themeColor="textSecondary">
              Sem conexão: mostrando a versão salva neste aparelho.
            </ThemedText>
          )}
          {/* A página de serviços ganha o mapa de onde eles ficam; o texto continua no banco. */}
          {page.slug === 'servicos' && <ServicesMap />}
          <Markdown source={page.body} />
          <PageList items={guideItems(childrenOf(pages, page.slug))} />
          <ThemedText type="small" themeColor="textSecondary">
            Atualizado em {formatDate(page.updatedAt)}.
          </ThemedText>
        </>
      )}
    </Screen>
  );
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}
