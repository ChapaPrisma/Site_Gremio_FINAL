import { Link } from 'expo-router';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function HomeScreen() {
  return (
    <Screen>
      <ThemedText type="title" role="heading" aria-level={1}>
        Site do Grêmio Politécnico
      </ThemedText>
      <ThemedText>
        Em construção. O mesmo código gera este site e os apps de iOS e Android, que virão depois.
      </ThemedText>

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Por enquanto
      </ThemedText>
      <ThemedText>
        <Link href="/features">
          <ThemedText type="linkPrimary">Funcionalidades</ThemedText>
        </Link>
        : a lista do que o site deve ter, lida do banco de dados.
      </ThemedText>
      <ThemedText>
        <Link href="/about">
          <ThemedText type="linkPrimary">Sobre</ThemedText>
        </Link>
        : como o projeto é mantido e onde fica o código.
      </ThemedText>
    </Screen>
  );
}
