import type { Href } from 'expo-router';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { scenes, type SceneName } from '@/art/scenes';
import { MaxContentWidth, PageMargin, Spacing, type Tone } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { useTouchLife } from '@/lib/touch-life';
import { webClass } from '@/lib/web-class';

import { MinervaCrop } from './minerva';
import { SceneArt } from './scene';
import { SiteFooter } from './site-footer';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

export type ScreenScroll = ComponentRef<typeof ScrollView>;
export type BackLink = { href: Href; label: string };
// A capa da página: uma cena, ou uma cor com o desenho que a página quiser. Sem nada, a Minerva.
export type Cover = SceneName | { tone: Tone; art?: ReactNode };

type CoverProps = { title?: string; back?: BackLink; cover?: Cover };

// Moldura comum das telas: a capa com o título, as seções (src/components/section.tsx) e, na web, o
// rodapé. O Início passa a própria abertura em "hero".
export function Screen({
  title,
  back,
  cover,
  hero,
  scrollRef,
  children,
}: CoverProps & {
  // title é o h1 da página. Sem ele (uma página do banco que ainda não chegou), a capa fica vazia.
  hero?: ReactNode;
  // Para a tela rolar até um ponto depois de uma escolha.
  scrollRef?: RefObject<ScreenScroll | null>;
  children: ReactNode;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const life = useTouchLife();
  const tone = typeof cover === 'string' ? scenes[cover].wall : (cover?.tone ?? 'brand');

  return (
    <ScrollView
      ref={scrollRef}
      style={[{ backgroundColor: theme.background }, webClass('screen')]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}
      keyboardShouldPersistTaps="handled">
      <View ref={life} role="main" style={styles.main}>
        {hero ?? (
          <ToneContext value={tone}>
            <CoverBand title={title} back={back} cover={cover} tone={tone} />
          </ToneContext>
        )}
        {children}
      </View>
      <SiteFooter />
    </ScrollView>
  );
}

function CoverBand({ title, back, cover, tone }: CoverProps & { tone: Tone }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const art =
    typeof cover === 'string' ? (
      <SceneArt name={cover} />
    ) : (
      cover?.art && <View style={styles.customArt}>{cover.art}</View>
    );
  const wide = typeof cover === 'string' && scenes[cover].width > 330;
  const long = title !== undefined && longWord(title);

  return (
    <View
      style={[
        styles.cover,
        {
          backgroundColor: theme.background,
          paddingTop: Platform.OS === 'web' ? 0 : insets.top,
        },
        webClass('cover', `tone-${tone}`, art ? 'cover-scene' : 'cover-minerva'),
      ]}>
      {!art && tone === 'brand' && <MinervaCrop />}
      <View style={[styles.inner, art ? null : styles.innerPlain]}>
        <View style={[styles.text, art ? null : styles.textPlain, webClass('cover-text')]}>
          {back && (
            <TextLink href={back.href} type="strong">
              {`← ${back.label}`}
            </TextLink>
          )}
          {title !== undefined && (
            <ThemedText
              type="title"
              role="heading"
              aria-level={1}
              style={[
                long && styles.longTitle,
                webClass('cover-title', long && 'cover-title-long'),
              ]}>
              {title}
            </ThemedText>
          )}
        </View>
        {art && (
          <View
            aria-hidden={typeof cover === 'string'}
            style={[styles.art, webClass('cover-art', wide && 'cover-art-wide')]}>
            {art}
          </View>
        )}
      </View>
    </View>
  );
}

// Títulos com uma palavra comprida ("Funcionalidades") ficam menores, para a palavra caber
// inteira.
const longWord = (title: string) => title.split(' ').some((word) => word.length > 13);

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  main: {
    flexGrow: 1,
  },
  cover: {
    paddingHorizontal: PageMargin,
    alignItems: 'center',
    overflow: 'hidden',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  innerPlain: {
    minHeight: 132,
    justifyContent: 'flex-end',
    paddingBottom: 22,
  },
  text: {
    gap: Spacing.two,
  },
  // Ao lado da Minerva.
  textPlain: {
    maxWidth: '68%',
  },
  art: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'flex-end',
  },
  customArt: {
    width: '100%',
  },
  longTitle: Platform.OS === 'web' ? {} : { fontSize: 27, lineHeight: 30 },
});
