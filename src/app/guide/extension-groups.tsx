import { useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { groupTile } from '@/art/tiles';
import { Art } from '@/components/art';
import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { Knockout } from '@/components/knockout';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen, type ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, MaxTextWidth, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import {
  fetchExtensionGroups,
  groupByArea,
  readCachedExtensionGroups,
  type ExtensionGroup,
} from '@/lib/extension-groups';
import { scrollToView } from '@/lib/scroll-to-view';
import { webClass } from '@/lib/web-class';

// Os grupos de extensão e coletivos da Poli: um azulejo para cada, a lista por área e um mata-mata
// para quem não sabe qual procurar.
// Os dados vêm de public.extension_groups (src/lib/extension-groups.ts). O texto sobre extensão e
// a Feira de Extensão ficam na página "extensao" do guia, que aponta para cá.

const page: PageInfo = {
  title: 'Grupos de extensão e coletivos',
  description:
    'Os grupos de extensão e coletivos da Poli, por área: equipes de competição, tecnologia, mercado, impacto social, cultura e coletivos, com o site e as redes de cada um.',
};

export const generateMetadata = () => pageMetadata(page);

type Tiled = ExtensionGroup & { tile: string };

export default function ExtensionGroupsScreen() {
  const state = useCachedData(fetchExtensionGroups, readCachedExtensionGroups);
  const [area, setArea] = useState<string | null>(null);
  // O grupo escolhido no painel, destacado na lista.
  const [target, setTarget] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const scroll = useRef<ScreenScroll>(null);
  const items = useRef(new Map<string, ComponentRef<typeof View>>());

  const areas = (state.status === 'ready' ? groupByArea(state.data) : []).map(
    (item, areaIndex) => ({
      area: item.area,
      groups: item.groups.map((group, index) => ({
        ...group,
        tile: groupTile(group.name, areaIndex, index),
      })),
    }),
  );
  const groups: Tiled[] = areas.flatMap((item) => item.groups);
  const shown = areas.filter((item) => area === null || item.area === area);

  // Quem vem de um azulejo de outra tela chega com o grupo no endereço (?group=).
  const { group: asked } = useLocalSearchParams<{ group?: string }>();
  const ready = groups.length > 0;
  useEffect(() => {
    if (!ready || !asked) return;
    const timer = setTimeout(() => {
      setTarget(asked);
      const view = items.current.get(asked);
      if (view && scroll.current) scrollToView(scroll.current, view);
    }, 150);
    return () => clearTimeout(timer);
  }, [ready, asked]);

  function goTo(slug: string) {
    setArea(null);
    setTarget(slug);
    // Espera a lista inteira voltar, se estava filtrada.
    setTimeout(() => {
      const view = items.current.get(slug);
      if (view && scroll.current) scrollToView(scroll.current, view);
    }, 50);
  }

  return (
    <Screen
      title="Grupos de extensão e coletivos"
      scrollRef={scroll}
      back={{ href: '/guide', label: 'Aluno' }}
      cover="workshop">
      <PageHead title={page.title} />
      <Section tone="ice">
        <DataStatus
          state={state}
          error="Não foi possível carregar os grupos."
          offline="Sem conexão: mostrando a lista salva neste aparelho."
        />
        {groups.length > 0 && (
          <>
            {/* Atalho visual da lista de baixo, que tem os mesmos grupos com nome e links: o leitor de
              tela e o teclado passam direto por ele. */}
            <View aria-hidden style={styles.wall}>
              {groups.map((group) => (
                <Pressable
                  key={group.slug}
                  focusable={false}
                  tabIndex={-1}
                  onPress={() => goTo(group.slug)}
                  onHoverIn={() => setHovered(group.name)}
                  onHoverOut={() => setHovered(null)}
                  style={({ pressed }) => [
                    styles.wallTile,
                    webClass('wall-tile'),
                    pressed && styles.pressed,
                  ]}>
                  <Art svg={group.tile} style={styles.wallArt} />
                </Pressable>
              ))}
            </View>
            <ThemedText type="heading" aria-hidden>
              {hovered ?? 'Cada azulejo é um grupo. Toque num para ir até ele.'}
            </ThemedText>
          </>
        )}
      </Section>

      <Knockout
        tone="yellow"
        title="Não sabe qual procurar?"
        description="O site sorteia alguns grupos e você escolhe entre dois, até sobrar um para conhecer."
        square
        contenders={shown
          .flatMap((item) => item.groups)
          .map((group) => ({
            ...group,
            key: group.slug,
            detail: group.summary,
            art: group.tile,
          }))}
        renderWinner={(group) => (
          <>
            <ThemedText>{group.summary}</ThemedText>
            <GroupLinks group={group} />
          </>
        )}
      />

      <Section>
        <ThemedText type="lead" style={styles.intro}>
          Cada grupo tem o seu jeito de entrar: veja no site ou nas redes dele. Os links abrem fora
          do site.{' '}
          <TextLink href={{ pathname: '/guide/[slug]', params: { slug: 'extensao' } }}>
            O que é extensão
          </TextLink>
        </ThemedText>
        {areas.length > 0 && (
          <ChipGroup role="radiogroup" label="Área">
            <Chip role="radio" selected={area === null} onPress={() => setArea(null)}>
              Todas as áreas
            </Chip>
            {areas.map((item) => (
              <Chip
                key={item.area}
                role="radio"
                selected={area === item.area}
                onPress={() => setArea(item.area)}>
                {item.area}
              </Chip>
            ))}
          </ChipGroup>
        )}
        <View style={styles.areas}>
          {shown.map((item) => (
            <RuledRow key={item.area} title={item.area}>
              <View role="list" style={[styles.list, webClass('two-columns')]}>
                {item.groups.map((group) => (
                  <Group
                    key={group.slug}
                    group={group}
                    highlighted={group.slug === target}
                    ref={(view) => {
                      if (view) items.current.set(group.slug, view);
                      else items.current.delete(group.slug);
                    }}
                  />
                ))}
              </View>
            </RuledRow>
          ))}
        </View>
      </Section>

      <Section title="Seu grupo não está aqui?" split>
        <ThemedText>
          Fale com o Grêmio pelo{' '}
          <TextLink href={{ pathname: '/union/[slug]', params: { slug: 'contato' } }}>
            Contato
          </TextLink>{' '}
          para incluir o grupo ou corrigir uma informação. Quando o site tiver login, cada grupo vai
          poder editar a própria descrição e os links.
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: lista, descrições e links vêm do site antigo, que os conferiu em outubro de
          2026 na lista de grupos credenciados da Poli, nos sites dos grupos e no Jornal da USP]
        </ThemedText>
      </Section>
    </Screen>
  );
}

function Group({
  group,
  highlighted,
  ref,
}: {
  group: Tiled;
  highlighted: boolean;
  ref: (view: ComponentRef<typeof View> | null) => void;
}) {
  const theme = useTheme();
  return (
    <View
      ref={ref}
      role="listitem"
      style={[styles.group, highlighted && { backgroundColor: theme.backgroundSelected }]}>
      <Art svg={group.tile} style={styles.tile} />
      <View style={styles.groupText}>
        <ThemedText role="heading" aria-level={3} themeColor="heading" style={styles.name}>
          {group.name}
        </ThemedText>
        <ThemedText>{group.summary}</ThemedText>
        <GroupLinks group={group} />
      </View>
    </View>
  );
}

function GroupLinks({ group }: { group: ExtensionGroup }) {
  if (group.links.length === 0) return null;
  return (
    <View style={styles.links}>
      {group.links.map((link) => (
        <TextLink
          key={link.label}
          href={link.url as Href}
          type="strong"
          label={`${link.label}: ${group.name}`}>
          {link.label}
        </TextLink>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wall: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  // Seis por linha no celular; na tela larga, onze (src/global.css): os 33 grupos de hoje fecham
  // três fileiras.
  wallTile: {
    width: `${100 / 6}%`,
    aspectRatio: 1,
  },
  wallArt: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 2,
    bottom: 2,
  },
  pressed: {
    opacity: 0.6,
  },
  intro: {
    maxWidth: MaxTextWidth,
  },
  areas: {
    marginTop: Spacing.two,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
    rowGap: Spacing.three,
  },
  group: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '45%',
    minWidth: 270,
    flexDirection: 'row',
    gap: Spacing.three,
    padding: 6,
    margin: -6,
  },
  tile: {
    width: 60,
    height: 60,
  },
  groupText: {
    flex: 1,
    gap: Spacing.half,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 25,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    // Com a área de toque de cada link, 44 px entre uma linha e outra.
    rowGap: 18,
  },
});
