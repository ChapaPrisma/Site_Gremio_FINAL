import { Redirect, useLocalSearchParams, type Href } from 'expo-router';

import { View } from 'react-native';

import type { SceneName } from '@/art/scenes';
import { useCachedData } from '@/hooks/use-cached-data';
import { childrenOf, fetchPages, findPage, readCachedPages, type ContentPage } from '@/lib/pages';
import {
  buildings,
  buses,
  extensionGroups,
  firstSteps,
  pageHref,
  rooms,
  sports,
} from '@/lib/tools';

import { Article } from './article';
import { DataStatus } from './data-status';
import { LectureSeason } from './lecture-season';
import { NotFound } from './not-found';
import { PageHead } from './page-head';
import type { PageListItem } from './page-list';
import { Photo, photoCredit } from './photo';
import { PhotoStrip } from './photo-strip';
import { SceneArticle } from './scene-article';
import { SceneLinks } from './scene-links';
import { Screen } from './screen';
import { Section } from './section';
import { ServicesMap } from './services-map';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';
import { TraditionRows } from './tradition-rows';

// Uma página de texto do banco (public.pages), na área do aluno ou na do Grêmio: capa, texto,
// páginas de baixo e link para a de cima. A lógica está em src/lib/pages.ts e src/lib/markdown.ts.
export function ContentPageScreen({ area }: { area: { href: Href; label: string } }) {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const state = useCachedData(fetchPages, readCachedPages);

  // Endereço antigo de uma página que mudou de área ou virou tela: leva ao novo.
  const home = pageHref(slug);
  const homePath = typeof home === 'string' ? home : home.pathname;
  if (typeof home === 'string' || !homePath?.startsWith(String(area.href)))
    return <Redirect href={home} />;

  const pages = state.status === 'ready' ? state.data : [];
  const page = findPage(pages, slug);
  const parent = page?.parentSlug ? findPage(pages, page.parentSlug) : undefined;
  const back =
    parent && parent.slug !== 'gremio'
      ? {
          href: pageHref(parent.slug),
          label: parent.slug === 'ingressante' ? firstSteps.title : parent.title,
        }
      : area;

  if (!page) {
    return (
      <Screen
        title={state.status === 'ready' ? 'Página não encontrada' : area.label}
        back={area}
        cover={pageCovers[slug]}>
        <PageHead title={area.label} />
        {state.status === 'ready' ? (
          <NotFound href="/guide" label="Ver a área do aluno" />
        ) : (
          <Section reading>
            <DataStatus state={state} error="Não foi possível carregar esta página." />
          </Section>
        )}
      </Screen>
    );
  }

  const below = childrenOf(pages, page.slug);
  const tool = pageTools[page.slug];
  const bands = sectionScenes[page.slug];

  return (
    <Screen title={page.title} back={back} cover={coverOf(page)}>
      <PageHead title={page.title} />
      {page.slug === 'minerva' && <LectureSeason />}
      {page.slug === 'servicos' && (
        <Section tone="ice">
          <ServicesMap />
        </Section>
      )}
      {tool && below.length === 0 && (
        <Section tone="yellow">
          <TextLink href={tool.item.href} type="large">
            {tool.item.title}
          </TextLink>
          <ThemedText>{tool.item.description}</ThemedText>
        </Section>
      )}
      {page.slug === 'tradicoes' ? (
        <TraditionRows
          items={below.map((item) => ({ page: item, scene: coverOf(item) ?? 'trophies' }))}
        />
      ) : (
        below.length > 0 && (
          <Section tone="ice">
            <ChildPages parent={page.slug} pages={below} />
          </Section>
        )
      )}
      {bands && <SceneArticle source={page.body} art={bands} />}
      {/* O jornal abre com a capa de uma edição ao lado do texto. */}
      <Section split={page.slug === 'jornal'} aside={page.slug === 'jornal' && <NewspaperCover />}>
        <DataStatus
          state={state}
          error=""
          offline="Sem conexão: mostrando a versão salva neste aparelho."
        />
        {!bands && <Article source={page.body} />}
        <ThemedText type="small" themeColor="textSecondary">
          Atualizado em {formatDate(page.updatedAt)}.
        </ThemedText>
      </Section>
      <PhotoStrip slug={page.slug} />
    </Screen>
  );
}

// As páginas de dentro, cada uma com a sua cena, e a ferramenta do mesmo assunto na frente.
export function ChildPages({ parent, pages }: { parent: string; pages: ContentPage[] }) {
  const tool = pageTools[parent];
  return (
    <SceneLinks
      items={[
        ...(tool
          ? [
              {
                href: tool.item.href,
                scene: tool.scene,
                title: tool.item.title,
                text: tool.item.description,
              },
            ]
          : []),
        ...pages.map((page) => ({
          href: pageHref(page.slug),
          scene: coverOf(page) ?? 'hallway',
          title: page.title,
          // A descrição dos cursos é igual para todos: ali vai a sigla do CA, a primeira em negrito.
          text:
            parent === 'cursos' ? (/\*\*(.+?)\*\*/.exec(page.body)?.[1] ?? '') : page.description,
        })),
      ]}
    />
  );
}

// A cena de cada página de texto. Uma página nova, sem cena aqui, usa a da página de cima; sem
// ela, a Minerva.
const pageCovers: Partial<Record<string, SceneName>> = {
  'semana-de-recepcao': 'welcome',
  documentos: 'card',
  bandejoes: 'buffet',
  salas: 'classroom',
  matricula: 'agenda',
  bolsas: 'counter',
  cursos: 'library',
  'engenharia-civil': 'civil',
  'engenharia-ambiental': 'environmental',
  'engenharia-eletrica': 'electrical',
  'engenharia-de-computacao': 'computing',
  'engenharia-mecanica': 'mechanical',
  'engenharia-mecatronica': 'mechatronics',
  'engenharia-naval': 'naval',
  'engenharia-de-producao': 'production',
  'engenharia-quimica': 'chemical',
  'engenharia-materiais-metalurgica-nuclear': 'materials',
  'engenharia-minas-petroleo': 'mining',
  tradicoes: 'trophies',
  bichusp: 'sports',
  interusp: 'stands',
  integrapoli: 'tug',
  'bixos-e-bixetes': 'hallway',
  extensao: 'workshop',
  minerva: 'stage',
  'festas-esportes-cultura': 'party',
  projetos: 'welcome',
  servicos: 'stalls',
  representacao: 'assembly',
  jornal: 'newsstand',
  contato: 'office',
};

const coverOf = ({ slug, parentSlug }: ContentPage) =>
  pageCovers[slug] ?? (parentSlug ? pageCovers[parentSlug] : undefined);

// Páginas em que cada seção vira uma faixa com cena, na ordem do texto.
const sectionScenes: Partial<Record<string, SceneName[]>> = {
  projetos: ['library', 'stage', 'school'],
};

// A ferramenta que faz o que o texto da página explica: aparece antes dele.
const pageTools: Partial<Record<string, { item: PageListItem; scene: SceneName }>> = {
  cursos: { item: buildings, scene: 'campus' },
  extensao: { item: extensionGroups, scene: 'workshop' },
  documentos: { item: buses, scene: 'bus' },
  salas: { item: rooms, scene: 'classroom' },
  bichusp: { item: sports, scene: 'sports' },
  interusp: { item: sports, scene: 'sports' },
};

function NewspaperCover() {
  return (
    <View style={{ gap: 10, maxWidth: 420 }}>
      <Photo name="newspaper" />
      <ThemedText type="small" themeColor="textSecondary">
        {photoCredit}
      </ThemedText>
    </View>
  );
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}
