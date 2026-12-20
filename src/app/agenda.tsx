import { PageHead, pageMetadata, type PageInfo } from "@/components/page-head";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";

// Tela provisória: a funcionalidade entra por um PR próprio na branch de migração
// (docs/migracao.md).

const page: PageInfo = {
  title: "Agenda",
  description:
    "As datas que importam na Poli: calendário da USP, provas, Atlética, centros acadêmicos e grupos de extensão.",
};

export const generateMetadata = () => pageMetadata(page);

export default function AgendaScreen() {
  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Agenda
      </ThemedText>
      <ThemedText>Em construção.</ThemedText>
    </Screen>
  );
}
