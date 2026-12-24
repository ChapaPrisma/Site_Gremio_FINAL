import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { fetchFeatureGroups, type FeatureGroup } from '@/lib/features';

const page: PageInfo = {
  title: 'Funcionalidades',
  description:
    'O que o site e o app do Grêmio Politécnico devem ter, agrupado pelo que cada item exige.',
};

export const generateMetadata = () => pageMetadata(page);

type State =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; groups: FeatureGroup[] };

export default function FeaturesScreen() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    fetchFeatureGroups()
      .then((groups) => active && setState({ status: 'ready', groups }))
      .catch(() => active && setState({ status: 'error' }));
    return () => {
      active = false;
    };
  }, []);

  return (
    <Screen title="Funcionalidades" back={{ href: '/guide', label: 'Guia' }}>
      <PageHead title={page.title} />
      <Section>
        <ThemedText type="lead" style={styles.intro}>
          O que o site deve ter, agrupado pelo que cada item exige. A lista é uma referência, não um
          compromisso.
        </ThemedText>
        {state.status === 'ready' ? (
          state.groups.map((group) => (
            <RuledRow key={group.category} title={group.category}>
              <View role="list" style={styles.list}>
                {group.features.map((feature) => (
                  <View key={feature.id} role="listitem">
                    <ThemedText type="bold">
                      {feature.title}
                      {feature.underReview && (
                        <ThemedText themeColor="textSecondary"> (em avaliação)</ThemedText>
                      )}
                    </ThemedText>
                    {feature.note && (
                      <ThemedText themeColor="textSecondary">{feature.note}</ThemedText>
                    )}
                  </View>
                ))}
              </View>
            </RuledRow>
          ))
        ) : (
          <DataStatus
            state={state.status === 'error' ? { status: 'error' } : { status: 'loading' }}
            error="Não foi possível carregar a lista. Tente de novo mais tarde."
          />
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
    gap: Spacing.two,
  },
});
