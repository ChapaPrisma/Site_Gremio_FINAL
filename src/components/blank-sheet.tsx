import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

// A folha em branco de uma lista que ainda não tem nada: as colunas que ela vai ter e linhas vazias, sem
// nenhum dado inventado.
export function BlankSheet({ label, columns }: { label: string; columns: string[] }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.sheet,
        { borderColor: theme.border, backgroundColor: theme.backgroundElement },
      ]}>
      <View role="list" aria-label={label} style={[styles.row, { borderColor: theme.border }]}>
        {columns.map((column, index) => (
          <ThemedText
            key={column}
            role="listitem"
            type="smallBold"
            style={[styles.cell, index === 1 && styles.wide]}>
            {column}
          </ThemedText>
        ))}
      </View>
      {[0, 1, 2, 3].map((line) => (
        <View
          key={line}
          aria-hidden
          style={[styles.row, styles.blank, { borderColor: theme.backgroundSelected }]}>
          {columns.map((column, index) => (
            <View
              key={column}
              style={[
                styles.cell,
                styles.column,
                index === 1 && styles.wide,
                index === 0 && styles.first,
                { borderColor: theme.backgroundSelected },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderWidth: 2,
    borderTopWidth: 6,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 2,
  },
  blank: {
    height: 46,
    borderBottomWidth: 1,
  },
  cell: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    paddingVertical: Spacing.two,
    paddingHorizontal: 6,
  },
  wide: {
    flexGrow: 1.6,
  },
  column: {
    borderLeftWidth: 1,
  },
  first: {
    borderLeftWidth: 0,
  },
});
