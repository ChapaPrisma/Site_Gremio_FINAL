import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ButtonLink } from '@/components/button-link';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PartnerWall } from '@/components/partner-wall';
import { RuledRow } from '@/components/ruled-row';
import { SceneLinks, type SceneLink } from '@/components/scene-links';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { rangeLabel } from '@/lib/calendar';
import {
  fetchInternships,
  openInternships,
  readCachedInternships,
  type Internship,
} from '@/lib/internships';
import { pageHref } from '@/lib/tools';

// Para empresas, instituições e grupos: o que uma parceria apoia, como ela funciona e as vagas de
// estágio das empresas parceiras (public.internships). Os projetos ficam em /union/projects.

const page: PageInfo = {
  title: 'Parcerias',
  description:
    'Para empresas, instituições e grupos de extensão: o que uma parceria com o Grêmio Politécnico apoia, como ela funciona e as vagas de estágio dos parceiros.',
};

export const generateMetadata = () => pageMetadata(page);

const causes: SceneLink[] = [
  {
    href: pageHref('projetos'),
    scene: 'school',
    title: 'Ações sociais',
    text: 'Poli Vai à Escola e Meninas na Poli, com escolas públicas.',
  },
  {
    href: '/guide/semana-de-recepcao',
    scene: 'welcome',
    title: 'Semana de Recepção',
    text: 'A primeira semana de quem acabou de entrar.',
  },
  {
    href: '/guide/extension-groups',
    scene: 'workshop',
    title: 'Grupos de extensão',
    text: 'Equipes de competição, tecnologia, cultura, e a feira que reúne todos.',
  },
  {
    href: '/guide/minerva',
    scene: 'stage',
    title: 'Aulas Magnas',
    text: 'Grandes nomes num auditório da Poli.',
  },
  {
    href: pageHref('projetos'),
    scene: 'languages',
    title: 'Auxílio para idiomas',
    text: 'Para o preço do curso não ser barreira.',
  },
];

export default function PartnersScreen() {
  const state = useCachedData(fetchInternships, readCachedInternships);
  const internships = state.status === 'ready' ? openInternships(state.data) : [];
  return (
    <Screen title="Parcerias" back={{ href: '/union', label: 'O Grêmio' }} cover="gears">
      <PageHead title={page.title} />
      <Section
        split
        title="Tem um lugar vago na parede"
        aside={
          <>
            <ThemedText type="lead">
              Cada azulejo é um grupo de extensão ou coletivo que faz a Poli andar. O Grêmio quer
              juntar a eles empresas e instituições que topem construir projetos com os alunos.
            </ThemedText>
            <ButtonLink href="/union/contato">Propor uma parceria</ButtonLink>
            <TextLink href="/guide/extension-groups" type="strong">
              Conhecer os grupos
            </TextLink>
          </>
        }>
        <PartnerWall href="/union/contato" />
      </Section>
      <Section tone="ice" title="O que uma parceria apoia">
        <SceneLinks items={causes} />
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: lista do site antigo; confirmar com a diretoria]
        </ThemedText>
      </Section>
      <Section title="Como funciona">
        <RuledRow title="Você conta a ideia">
          <ThemedText>
            Uma empresa, uma instituição ou um grupo fala com o Grêmio: o{' '}
            <TextLink href="/union/contato">Contato</TextLink> diz onde. [A PREENCHER: canal para
            empresas e prazo de resposta]
          </ThemedText>
        </RuledRow>
        <RuledRow title="Vira um projeto">
          <ThemedText>
            Com objetivo, prazo e responsável, publicado em{' '}
            <TextLink href="/union/projects">Projetos em andamento</TextLink>.
          </ThemedText>
        </RuledRow>
        <RuledRow title="Todo mundo acompanha">
          <ThemedText>
            As atualizações aparecem no projeto e o dinheiro, na{' '}
            <TextLink href="/union/transparency">Transparência</TextLink>.
          </ThemedText>
        </RuledRow>
      </Section>
      <Section
        tone="yellow"
        title="Vagas de estágio"
        split
        aside={
          <ThemedText>
            De empresas parceiras. A inscrição é no site da empresa: o Grêmio não recebe currículo.
          </ThemedText>
        }>
        <DataStatus
          state={state}
          error="Não foi possível carregar as vagas."
          offline="Sem conexão: mostrando as vagas salvas neste aparelho."
          inline
        />
        {state.status === 'ready' && internships.length === 0 && (
          <>
            <ThemedText type="heading">Nenhuma vaga aberta agora.</ThemedText>
            <ThemedText>
              Sua empresa quer contratar politécnicos? A primeira vaga publicada aqui pode ser a
              sua.
            </ThemedText>
          </>
        )}
        <View role="list" style={styles.list}>
          {internships.map((item) => (
            <Vacancy key={item.id} item={item} />
          ))}
        </View>
      </Section>
    </Screen>
  );
}

function Vacancy({ item }: { item: Internship }) {
  const details = [
    item.courses.length > 0 ? item.courses.join(', ') : 'Qualquer curso',
    item.place,
    item.closesOn && `Até ${rangeLabel({ startsOn: item.closesOn, endsOn: item.closesOn })}`,
  ];
  return (
    <View role="listitem" style={styles.vacancy}>
      <ThemedText role="heading" aria-level={3} themeColor="heading" style={styles.name}>
        {item.title}, {item.company}
      </ThemedText>
      <ThemedText type="bold">{details.filter(Boolean).join('. ')}.</ThemedText>
      {item.description && <ThemedText>{item.description}</ThemedText>}
      <TextLink
        href={item.applyUrl as Href}
        type="strong"
        label={`Inscrição: ${item.title}, ${item.company}`}>
        Inscrição no site da empresa
      </TextLink>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 28,
  },
  vacancy: {
    gap: Spacing.one,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 23,
    lineHeight: 28,
  },
});
