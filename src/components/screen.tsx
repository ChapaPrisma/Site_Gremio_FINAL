import type { Href } from 'expo-router';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { MinervaCrop } from './minerva';
import { SiteFooter } from './site-footer';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

export type ScreenScroll = ComponentRef<typeof ScrollView>;
export type BackLink = { href: Href; label: string };

// Moldura comum das telas: a faixa azul da Minerva com o título, as seções (src/components/
// section.tsx) e, na web, o rodapé. O Início passa a própria abertura em "hero".
export function Screen({
  title,
  back,
  hero,
  scrollRef,
  children,
}: {
  // O h1 da página. Sem ele (uma página do banco que ainda não chegou), a faixa aparece vazia.
  title?: string;
  back?: BackLink;
  hero?: ReactNode;
  // Para a tela rolar até um ponto depois de uma escolha.
  scrollRef?: RefObject<ScreenScroll | null>;
  children: ReactNode;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const top = Platform.OS === 'web' ? 0 : insets.top;

  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}
      keyboardShouldPersistTaps="handled">
      <View role="main" style={styles.main}>
        <ToneContext value="brand">
          <View
            style={[
              styles.cover,
              { backgroundColor: theme.brand, paddingTop: top },
              webClass('cover', 'tone-brand', hero !== undefined && 'cover-home'),
            ]}>
            <MinervaCrop large={hero !== undefined} />
            <View style={styles.coverInner}>
              {back && (
                <View style={webClass('cover-back')}>
                  <TextLink href={back.href} type="strong">
                    {`← ${back.label}`}
                  </TextLink>
                </View>
              )}
              {hero ??
                (title !== undefined && (
                  <ThemedText
                    type="title"
                    role="heading"
                    aria-level={1}
                    style={[
                      styles.title,
                      longWord(title) && styles.longTitle,
                      webClass('cover-title', longWord(title) && 'cover-title-long'),
                    ]}>
                    {title}
                  </ThemedText>
                ))}
            </View>
          </View>
        </ToneContext>
        {children}
      </View>
      <SiteFooter />
    </ScrollView>
  );
}

// Títulos com uma palavra comprida ("Funcionalidades") ficam menores no celular, para a palavra
// caber inteira ao lado da Minerva.
const longWord = (title: string) => title.split(' ').some((word) => word.length > 11);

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
  coverInner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    minHeight: 132,
    justifyContent: 'flex-end',
    paddingTop: Spacing.three,
    paddingBottom: 22,
    gap: Spacing.two,
  },
  title: {
    maxWidth: '68%',
  },
  longTitle: Platform.OS === 'web' ? {} : { fontSize: 27, lineHeight: 30 },
});
