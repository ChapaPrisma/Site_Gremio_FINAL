import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { PageHead, pageMetadata, type PageInfo } from "@/components/page-head";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { fetchFeatureGroups, type FeatureGroup } from "@/lib/features";

const page: PageInfo = {
  title: "Funcionalidades",
  description:
    "O que o site e o app do Grêmio Politécnico devem ter, agrupado pelo que cada item exige.",
};

export const generateMetadata = () => pageMetadata(page);

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; groups: FeatureGroup[] };

export default function FeaturesScreen() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;
    fetchFeatureGroups()
      .then((groups) => active && setState({ status: "ready", groups }))
      .catch(() => active && setState({ status: "error" }));
    return () => {
      active = false;
    };
  }, []);

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href="/guide">
        <ThemedText type="linkPrimary">← Guia</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Funcionalidades
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        O que o site deve ter, agrupado pelo que cada item exige. A lista é uma
        referência, não um compromisso.
      </ThemedText>

      {state.status === "loading" && (
        <ActivityIndicator accessibilityLabel="Carregando" />
      )}
      {state.status === "error" && (
        <ThemedText>
          Não foi possível carregar a lista. Tente de novo mais tarde.
        </ThemedText>
      )}
      {state.status === "ready" &&
        state.groups.map((group) => (
          <View key={group.category} style={styles.group}>
            <ThemedText type="subtitle" role="heading" aria-level={2}>
              {group.category}
            </ThemedText>
            {group.features.map((feature) => (
              <View key={feature.id} role="listitem" style={styles.item}>
                <ThemedText type="smallBold">
                  {feature.title}
                  {feature.underReview && (
                    <ThemedText type="small" themeColor="textSecondary">
                      {" "}
                      (em avaliação)
                    </ThemedText>
                  )}
                </ThemedText>
                {feature.note && (
                  <ThemedText type="small" themeColor="textSecondary">
                    {feature.note}
                  </ThemedText>
                )}
              </View>
            ))}
          </View>
        ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.two,
  },
  item: {
    gap: Spacing.half,
  },
});
