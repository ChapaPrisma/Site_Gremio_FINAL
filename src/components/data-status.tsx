import { ActivityIndicator } from 'react-native';

import type { CachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

// O que dizer enquanto os dados do banco chegam, quando não chegam e quando o que aparece é a cópia
// salva no aparelho. Uma frase de cada, escrita pela tela.
export function DataStatus({
  state,
  error,
  offline,
}: {
  state: CachedData<unknown>;
  error: string;
  offline?: string;
}) {
  const theme = useTheme();
  if (state.status === 'loading') {
    return (
      <ActivityIndicator
        accessibilityLabel="Carregando"
        color={theme.heading}
        style={{ alignSelf: 'flex-start' }}
      />
    );
  }
  if (state.status === 'error') return <ThemedText>{error}</ThemedText>;
  if (state.offline && offline) {
    return <ThemedText themeColor="textSecondary">{offline}</ThemedText>;
  }
  return null;
}
