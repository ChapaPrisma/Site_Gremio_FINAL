import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ButtonLink } from '@/components/button-link';
import { ClassTileMaker } from '@/components/class-tile-maker';
import { Commitments } from '@/components/commitments';
import { Deeds } from '@/components/deeds';
import { Doors } from '@/components/doors';
import { JoinBand } from '@/components/join-band';
import { HistoryTeaser } from '@/components/history-teaser';
import { LedSign } from '@/components/led-sign';
import { Mosaic } from '@/components/mosaic';
import { Notices } from '@/components/notices';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PartnerWall } from '@/components/partner-wall';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, PageMargin, Spacing } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useNowMessages } from '@/hooks/use-now-messages';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

// O Início apresenta o Grêmio: quem é, o que faz, o que quer fazer e por qual porta cada pessoa entra.
// O dia a dia do aluno está em /guide; aqui ele aparece no letreiro. Os fatos sobre o Grêmio ficam em
// src/lib/union.ts.

const page: PageInfo = {
  description:
    'O Grêmio Politécnico representa os alunos da Escola Politécnica da USP desde 1903. Área do aluno, projetos, parcerias e ex-alunos.',
};

export const generateMetadata = () => pageMetadata(page);

export default function HomeScreen() {
  const messages = useNowMessages();
  return (
    <Screen
      hero={
        <ToneContext value="brand">
          <Hero />
        </ToneContext>
      }>
      <PageHead />
      <LedSign messages={messages} />
      <Notices />
      <Doors />
      <Section title="O que o Grêmio já faz">
        <Deeds />
        <View style={styles.after}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
            [A CONFERIR: os números são do site antigo; confirmar cada um com a diretoria]
          </ThemedText>
          <TextLink href="/union/projetos" type="strong">
            Todos os projetos e o apoio ao aluno
          </TextLink>
        </View>
      </Section>
      <Section tone="yellow" title="O que a gente quer fazer">
        <Commitments />
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: compromissos do site antigo; confirmar com a diretoria]
        </ThemedText>
      </Section>
      <HistoryTeaser />
      <JoinBand />
      <Section
        tone="ice"
        title="Quem constrói com a gente"
        split
        aside={
          <>
            <ThemedText>
              Cada azulejo é um grupo de extensão ou coletivo da Poli. O espaço vazio é de quem
              quiser entrar: uma empresa, uma instituição, um grupo novo.
            </ThemedText>
            <ButtonLink href="/union/partners">Fazer uma parceria</ButtonLink>
            <TextLink href="/guide/extension-groups" type="strong">
              Conhecer os grupos
            </TextLink>
          </>
        }>
        <PartnerWall href="/union/partners" />
      </Section>
      <Section tone="night" title="Toda turma tem um azulejo">
        <ThemedText type="lead" style={styles.lead}>
          A engenharia dá o emblema e as cores, as do centrinho dela. O ano de formatura dá a
          moldura.
        </ThemedText>
        <View style={webClass('tile-teaser')}>
          <ClassTileMaker />
        </View>
        <TextLink href="/union/alumni" type="strong">
          Achar o azulejo da minha turma
        </TextLink>
      </Section>
    </Screen>
  );
}

function Hero() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.hero,
        { backgroundColor: theme.background },
        Platform.OS !== 'web' && { paddingTop: insets.top + 40, minHeight: 520 },
        webClass('tone-brand', 'hero'),
      ]}>
      <View style={[styles.heroText, webClass('hero-text')]}>
        <ThemedText
          type="title"
          role="heading"
          aria-level={1}
          style={[styles.title, webClass('hero-title')]}>
          {'Grêmio\nPolitécnico'}
        </ThemedText>
        <ThemedText type="lead" style={styles.tagline}>
          A casa dos alunos da Escola Politécnica da USP desde 1903.
        </ThemedText>
        <View style={styles.actions}>
          <ButtonLink href="/guide">Sou aluno</ButtonLink>
          <ButtonLink href="/union" outline>
            Conhecer o Grêmio
          </ButtonLink>
        </View>
      </View>
      <Mosaic />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    overflow: 'hidden',
  },
  heroText: {
    paddingHorizontal: PageMargin,
    gap: Spacing.four,
    zIndex: 1,
  },
  title: Platform.OS === 'web' ? {} : { fontSize: 50, lineHeight: 50 },
  tagline: {
    fontFamily: Fonts.semibold,
    fontSize: 23,
    lineHeight: 31,
    maxWidth: 420,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  after: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: Spacing.five,
    rowGap: Spacing.three,
  },
  note: {
    flexShrink: 1,
  },
  lead: {
    maxWidth: 680,
  },
});
