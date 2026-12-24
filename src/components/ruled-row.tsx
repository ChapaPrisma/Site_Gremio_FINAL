import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

// Bloco de uma lista longa: um fio grosso em cima, o nome de um lado e o conteúdo do outro. É o que
// separa os meses da Agenda, as áreas dos grupos e os passos do Manual do bixo, em vez de caixas.
export function RuledRow({
  title,
  level = 2,
  aside,
  children,
}: {
  title: string;
  level?: 2 | 3;
  // Vai embaixo do nome.
  aside?: ReactNode;
  children: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { borderColor: theme.border }]}>
      <View style={styles.side}>
        <ThemedText role="heading" aria-level={level} type="heading" style={styles.title}>
          {title}
        </ThemedText>
        {aside}
      </View>
      <View style={styles.main}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // As mesmas colunas de <Section split>, para os títulos e os textos se alinharem.
    columnGap: 48,
    rowGap: Spacing.three,
    borderTopWidth: 4,
    paddingVertical: 28,
  },
  side: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 25,
    lineHeight: 29,
    letterSpacing: -0.6,
  },
  main: {
    flexGrow: 2,
    flexShrink: 1,
    flexBasis: 520,
    minWidth: 0,
    gap: Spacing.three,
  },
});
