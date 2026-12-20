import { Link } from "expo-router";

import { PageHead, pageMetadata, type PageInfo } from "@/components/page-head";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";

const repositoryUrl = "https://github.com/ChapaPrisma/Site_Gremio_FINAL";

const page: PageInfo = {
  title: "Sobre",
  description:
    "Como o site do Grêmio Politécnico é mantido, onde fica o código e como as decisões são registradas.",
};

export const generateMetadata = () => pageMetadata(page);

export default function AboutScreen() {
  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href="/guide">
        <ThemedText type="linkPrimary">← Guia</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Sobre
      </ThemedText>

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Onde fica o código
      </ThemedText>
      <ThemedText>
        No GitHub, em{" "}
        <Link href={repositoryUrl}>
          <ThemedText type="linkPrimary">
            ChapaPrisma/Site_Gremio_FINAL
          </ThemedText>
        </Link>
        . Toda mudança entra por pull request, com um resumo, e as que importam
        para quem usa ou mantém o site ganham uma linha no changelog.
      </ThemedText>

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Como as decisões são registradas
      </ThemedText>
      <ThemedText>
        Escolhas de tecnologia, hospedagem e organização ficam em docs/decisoes,
        no repositório, com o que foi decidido e por quê. Assim, a próxima
        gestão entende o estado do projeto sem depender de quem já saiu.
      </ThemedText>
    </Screen>
  );
}
