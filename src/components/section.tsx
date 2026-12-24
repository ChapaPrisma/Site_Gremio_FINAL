import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { MaxContentWidth, MaxTextWidth, PageMargin, Spacing, type Tone } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';

export type SectionProps = {
  children?: ReactNode;
  // Fundo da faixa, de ponta a ponta. Sem ele, o fundo da página.
  tone?: Tone;
  // Título da seção (h2).
  title?: string;
  // Título de um lado e conteúdo do outro, quando a tela é larga.
  split?: boolean;
  // Vai logo abaixo do título: um link, um desenho.
  aside?: ReactNode;
  // Texto corrido: linhas curtas, boas de ler.
  reading?: boolean;
  // Encosta na seção anterior do mesmo fundo.
  tight?: boolean;
};

// Uma faixa da página. Toda tela é uma pilha delas dentro de <Screen>.
export function Section({ tone, ...content }: SectionProps) {
  if (!tone) return <Band {...content} />;
  return (
    <ToneContext value={tone}>
      <Band tone={tone} {...content} />
    </ToneContext>
  );
}

function Band({ children, tone, title, split, aside, reading, tight }: SectionProps) {
  const theme = useTheme();
  const heading = title !== undefined && (
    <ThemedText type="subtitle" role="heading" aria-level={2}>
      {title}
    </ThemedText>
  );
  // Sem título, o lado é só um desenho: no celular ele vem depois do que a pessoa procura.
  const artLast = split && !title;
  return (
    <View
      style={[
        styles.band,
        tone && { backgroundColor: theme.background },
        tight && styles.tight,
        webClass('band', tone ? `tone-${tone}` : false, tight === true && 'band-tight'),
      ]}>
      <View style={[styles.inner, split ? styles.split : styles.stack, artLast && styles.artLast]}>
        {split ? (
          <>
            <View style={styles.side}>
              {heading}
              {aside}
            </View>
            <View style={[styles.main, reading && styles.reading]}>{children}</View>
          </>
        ) : (
          <>
            {heading}
            {aside}
            {reading ? <View style={[styles.stack, styles.reading]}>{children}</View> : children}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: PageMargin,
    paddingTop: 38,
    paddingBottom: 44,
  },
  tight: {
    paddingTop: 0,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  // Quebra em duas linhas sozinho quando as colunas não cabem, sem depender da largura da tela.
  split: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 48,
    rowGap: 28,
  },
  // Na ordem invertida, "flex-end" é o alto da linha.
  artLast: {
    flexWrap: 'wrap-reverse',
    alignItems: 'flex-end',
  },
  side: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  main: {
    flexGrow: 2,
    flexShrink: 1,
    flexBasis: 520,
    minWidth: 0,
    gap: Spacing.three,
  },
  stack: {
    gap: Spacing.three,
  },
  reading: {
    maxWidth: MaxTextWidth,
  },
});
