import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Toned } from '@/components/toned';
import { MaxTextWidth, Spacing, type Tone } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { featureStatusLabels, fetchFeatureGroups, type FeatureStatus } from '@/lib/features';
import { webClass } from '@/lib/web-class';

const page: PageInfo = {
  title: 'Funcionalidades',
  description: 'O que o site e o app do Grêmio Politécnico devem ter e em que pé está cada parte.',
};

export const generateMetadata = () => pageMetadata(page);

const statusTones: Record<FeatureStatus, Tone> = {
  ready: 'mint',
  partial: 'sun',
  login: 'lilac',
  review: 'peach',
};

// Sem cópia no aparelho: é uma lista para quem mantém o site.
const noCopy = async () => null;

export default function FeaturesScreen() {
  const state = useCachedData(fetchFeatureGroups, noCopy);

  return (
    <Screen title="Funcionalidades" back={{ href: '/guide/about', label: 'Sobre' }} cover="builder">
      <PageHead title={page.title} />
      <Section>
        <ThemedText type="lead" style={styles.intro}>
          O que o site e o app devem ter e em que pé está cada parte. Quase tudo o que falta espera
          uma destas duas coisas: o login, para as entidades publicarem, ou um dado do Grêmio.
        </ThemedText>
        {state.status === 'ready' ? (
          state.data.map((group) => (
            <RuledRow key={group.category} title={group.category}>
              <View role="list" style={styles.list}>
                {group.features.map((feature) => (
                  <View
                    key={feature.id}
                    role="listitem"
                    style={[styles.feature, webClass('feature')]}>
                    <View style={styles.text}>
                      {feature.href ? (
                        <TextLink href={feature.href as Href} type="large">
                          {feature.title}
                        </TextLink>
                      ) : (
                        <ThemedText type="heading">{feature.title}</ThemedText>
                      )}
                      {feature.note && <ThemedText>{feature.note}</ThemedText>}
                    </View>
                    <Toned tone={statusTones[feature.status]} style={styles.status}>
                      <ThemedText type="smallBold">
                        {featureStatusLabels[feature.status]}
                      </ThemedText>
                    </Toned>
                  </View>
                ))}
              </View>
            </RuledRow>
          ))
        ) : (
          <DataStatus state={state} error="Não foi possível carregar a lista." />
        )}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    maxWidth: MaxTextWidth,
  },
  list: {
    gap: Spacing.four,
  },
  feature: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    columnGap: Spacing.four,
    rowGap: Spacing.two,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    gap: 2,
  },
  status: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
