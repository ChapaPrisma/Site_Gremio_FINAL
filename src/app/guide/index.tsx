import { Link } from "expo-router";
import { ActivityIndicator } from "react-native";

import { PageHead, pageMetadata, type PageInfo } from "@/components/page-head";
import { PageList } from "@/components/page-list";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { useCachedData } from "@/hooks/use-cached-data";
import { childrenOf, fetchPages, readCachedPages } from "@/lib/pages";

// Tela provisória: a primeira tela do guia, com as páginas de primeiro nível.
// Os textos vêm de public.pages; a lógica está em src/lib/pages.ts.

const page: PageInfo = {
  title: "Guia",
  description:
    "Guia do Grêmio Politécnico: apoio ao ingressante, cursos e CAs, tradições, extensão e contato.",
};

export const generateMetadata = () => pageMetadata(page);

export default function GuideScreen() {
  const state = useCachedData(fetchPages, readCachedPages);

  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Guia
      </ThemedText>

      {state.status === "loading" && (
        <ActivityIndicator accessibilityLabel="Carregando" />
      )}
      {state.status === "error" && (
        <ThemedText>
          Não foi possível carregar o guia. Tente de novo mais tarde.
        </ThemedText>
      )}
      {state.status === "ready" && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando o guia salvo neste aparelho.
        </ThemedText>
      )}
      {state.status === "ready" && (
        <PageList pages={childrenOf(state.data, null)} />
      )}

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Sobre o site
      </ThemedText>
      <ThemedText>
        <Link href="/guide/features">
          <ThemedText type="linkPrimary">Funcionalidades</ThemedText>
        </Link>
        : o que o site deve ter.{" "}
        <Link href="/guide/about">
          <ThemedText type="linkPrimary">Sobre</ThemedText>
        </Link>
        : como o projeto é mantido.
      </ThemedText>
    </Screen>
  );
}
