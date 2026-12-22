import { Link } from 'expo-router';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

const page: PageInfo = {
  description:
    'O Grêmio Politécnico representa os alunos da Escola Politécnica da USP. Cardápio dos bandejões, Fujas, agenda e guia do aluno.',
};

export const generateMetadata = () => pageMetadata(page);

export default function HomeScreen() {
  return (
    <Screen>
      <PageHead />
      <ThemedText type="title" role="heading" aria-level={1}>
        Site do Grêmio Politécnico
      </ThemedText>
      <ThemedText>
        O Grêmio Politécnico representa os alunos da Escola Politécnica da USP. Este site está em
        construção; o mesmo código gera os apps de iOS e Android, que virão depois.
      </ThemedText>

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Por enquanto
      </ThemedText>
      <ThemedText>
        <Link href="/guide/features">
          <ThemedText type="linkPrimary">Funcionalidades</ThemedText>
        </Link>
        : a lista do que o site deve ter, lida do banco de dados.
      </ThemedText>
      <ThemedText>
        <Link href="/guide/about">
          <ThemedText type="linkPrimary">Sobre</ThemedText>
        </Link>
        : como o projeto é mantido e onde fica o código.
      </ThemedText>
      <ThemedText><Link href="/guide/rooms"><ThemedText type="linkPrimary">Salas e grade</ThemedText></Link>: salas livres agora, a sala de cada turma e um montador de grade.</ThemedText>
    </Screen>
  );
}
