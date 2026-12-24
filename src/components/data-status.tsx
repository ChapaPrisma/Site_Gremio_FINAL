import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { CachedData } from '@/hooks/use-cached-data';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { Chip } from './chip';
import { ThemedText } from './themed-text';

// O que dizer enquanto os dados do banco chegam, quando não chegam e quando o que aparece é a cópia
// salva no aparelho. Uma frase de cada, escrita pela tela.
export function DataStatus({
  state,
  error,
  offline,
  inline = false,
}: {
  state: CachedData<unknown>;
  error: string;
  offline?: string;
  // Só a linha de "Carregando", sem reservar a tela: o que vem depois já está no lugar certo.
  inline?: boolean;
}) {
  const theme = useTheme();
  if (state.status === 'loading') {
    return (
      <View style={[styles.loading, !inline && webClass('loading')]}>
        <ActivityIndicator aria-hidden color={theme.heading} />
        <ThemedText>Carregando</ThemedText>
      </View>
    );
  }
  if (state.status === 'error') {
    return (
      <View role="alert" style={styles.error}>
        <ThemedText>{error}</ThemedText>
        {state.retry && (
          <Chip role="button" onPress={state.retry}>
            Tentar de novo
          </Chip>
        )}
      </View>
    );
  }
  if (state.offline && offline) {
    return <ThemedText themeColor="textSecondary">{offline}</ThemedText>;
  }
  return null;
}

const styles = StyleSheet.create({
  loading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  error: {
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
});
