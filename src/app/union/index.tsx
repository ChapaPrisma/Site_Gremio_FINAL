import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ButtonLink } from '@/components/button-link';
import { Commitments } from '@/components/commitments';
import { Doors } from '@/components/doors';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { SceneLinks, type SceneLink } from '@/components/scene-links';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Timeline } from '@/components/timeline';
import { Spacing } from '@/constants/theme';
import { pageHref } from '@/lib/tools';

// Quem é o Grêmio: a história, o que ele mantém, o que quer fazer e como participar. Os marcos e os
// compromissos ficam em src/lib/union.ts; cada assunto tem a própria página.

const page: PageInfo = {
  title: 'O Grêmio',
  description:
    'Quem é o Grêmio Politécnico da USP: a história desde 1903, os projetos, os serviços, a representação dos alunos, as contas e como participar.',
};

export const generateMetadata = () => pageMetadata(page);

const fronts: SceneLink[] = [
  {
    href: pageHref('projetos'),
    scene: 'school',
    title: 'Projetos e apoio ao aluno',
    text: 'Poli Vai à Escola, Meninas na Poli, aulas de reforço, teatro.',
  },
  {
    href: pageHref('representacao'),
    scene: 'assembly',
    title: 'Representação',
    text: 'Quem fala pelos alunos onde os cursos são decididos.',
  },
  {
    href: pageHref('servicos'),
    scene: 'stalls',
    title: 'Serviços no campus',
    text: 'O que funciona na sede e nos prédios, no mapa.',
  },
  {
    href: '/union/transparency',
    scene: 'jar',
    title: 'Transparência',
    text: 'De onde vem e para onde vai o dinheiro.',
  },
  {
    href: pageHref('jornal'),
    scene: 'newsstand',
    photo: 'newspaper',
    title: 'Jornal O Politécnico',
    text: 'Escrito por alunos desde 1944.',
  },
  {
    href: '/union/projects',
    scene: 'gears',
    title: 'Projetos em andamento',
    text: 'Com grupos e empresas, com prazo e objetivo.',
  },
  {
    href: '/union/shop',
    scene: 'shop',
    title: 'Loja',
    text: 'Ainda não abriu, mas a camiseta você já pode desenhar.',
  },
];

export default function UnionScreen() {
  return (
    <Screen title="O Grêmio">
      <PageHead title={page.title} />
      <Section split title="Alunos cuidando da casa dos alunos">
        <ThemedText type="lead">
          O Grêmio Politécnico é a associação dos estudantes da Escola Politécnica da USP. Ele
          representa os alunos, mantém serviços no campus e toca projetos de apoio, de cultura e
          sociais, dentro e fora da Poli.
        </ThemedText>
        <ThemedText>
          [A PREENCHER: como o Grêmio se organiza (diretorias, eleição da gestão) e quem está nela]
        </ThemedText>
      </Section>
      <Doors title="Já se formou ou quer apoiar?" names={['graduate', 'partner']} />
      <Section title="O que o Grêmio mantém">
        <SceneLinks items={fronts} />
      </Section>
      <Section tone="brand" title="Mais de um século de Poli" split aside={<Engraving />}>
        <Timeline />
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: os anos são do site antigo. Falta confirmar o dia da fundação, 1º de
          setembro, e se o Grêmio é mesmo a segunda entidade estudantil mais antiga do Brasil]
        </ThemedText>
      </Section>
      <Section tone="yellow" title="O que a gente quer fazer">
        <Commitments />
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: compromissos do site antigo; confirmar com a diretoria]
        </ThemedText>
      </Section>
      <Section title="Quer fazer parte?" split>
        <ThemedText type="lead">
          O Grêmio é feito por quem aparece. Dá para ajudar num projeto, escrever no jornal ou
          trazer uma ideia nova.
        </ThemedText>
        <ThemedText>[A PREENCHER: como um aluno entra para o Grêmio e quando]</ThemedText>
        <View style={styles.actions}>
          <ButtonLink href="/union/contato">Falar com o Grêmio</ButtonLink>
          <ButtonLink href="/union/partners" outline>
            Propor uma parceria
          </ButtonLink>
        </View>
      </Section>
    </Screen>
  );
}

function Engraving() {
  return (
    <Image
      source={require('@/assets/images/photos/engraving.webp')}
      style={styles.engraving}
      contentFit="contain"
      alt="Gravura antiga da sede do Grêmio Politécnico, um prédio de seis andares"
    />
  );
}

const styles = StyleSheet.create({
  engraving: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
