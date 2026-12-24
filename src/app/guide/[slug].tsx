import { useLocalSearchParams } from 'expo-router';

import { DataStatus } from '@/components/data-status';
import { Markdown } from '@/components/markdown';
import { NotFound } from '@/components/not-found';
import { PageHead, pageMetadata } from '@/components/page-head';
import { guideItems, PageList, type PageListItem } from '@/components/page-list';
import { Scene } from '@/components/scene';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ServicesMap } from '@/components/services-map';
import type { SceneName } from '@/art/scenes';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { useCachedData } from '@/hooks/use-cached-data';
import { childrenOf, fetchPages, findPage, readCachedPages, type ContentPage } from '@/lib/pages';
import { buildings, buses, extensionGroups, firstSteps, rooms } from '@/lib/tools';

// Uma página do guia: texto, páginas de baixo e link para a de cima.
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

  const back = parent
    ? {
        href: { pathname: '/guide/[slug]' as const, params: { slug: parent.slug } },
        label: parent.title,
      }
    : { href: '/guide' as const, label: 'Guia' };

  if (!page) {
    return (
      <Screen
        title={state.status === 'ready' ? 'Página não encontrada' : 'Guia'}
        back={{ href: '/guide', label: 'Guia' }}>
        <PageHead title="Guia" />
        {state.status === 'ready' ? (
          <NotFound href="/guide" label="Ver o guia" />
        ) : (
          <Section reading>
            <DataStatus state={state} error="Não foi possível carregar esta página." />
          </Section>
        )}
      </Screen>
    );
  }

  const below = childrenOf(pages, page.slug);
  const drawing = pageScenes[page.slug];
  const tool = pageTools[page.slug];
  const text = (
    <>
      <DataStatus
        state={state}
        error=""
        offline="Sem conexão: mostrando a versão salva neste aparelho."
      />
      <Markdown source={page.body} />
      <ThemedText type="small" themeColor="textSecondary">
        Atualizado em {formatDate(page.updatedAt)}.
      </ThemedText>
    </>
  );

  return (
    <Screen title={page.title} back={back}>
      <PageHead title={page.title} />
      {/* A página de serviços ganha o mapa de onde eles ficam; o texto continua no banco. */}
      {page.slug === 'servicos' && (
        <Section tone="ice">
          <ServicesMap />
        </Section>
      )}
      {tool && (
        <Section tone="yellow">
          <TextLink href={tool.href} type="large">
            {tool.title}
          </TextLink>
          <ThemedText>{tool.description}</ThemedText>
        </Section>
      )}
      {drawing ? (
        <Section split reading aside={<Scene name={drawing} />}>
          {text}
        </Section>
      ) : (
        <Section reading>{text}</Section>
      )}
      {below.length > 0 && (
        <Section tone="ice">
          <PageList items={guideItems(below)} />
        </Section>
      )}
    </Screen>
  );
}

// As páginas que têm desenho. As outras são só texto: um desenho em cada uma viraria enfeite.
const pageScenes: Partial<Record<string, SceneName>> = {
  cursos: 'classroom',
  contato: 'counter',
};

// A ferramenta que faz o que o texto da página explica: aparece antes dele.
const pageTools: Partial<Record<string, PageListItem>> = {
  ingressante: firstSteps,
  cursos: buildings,
  extensao: extensionGroups,
  documentos: buses,
  salas: rooms,
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}
