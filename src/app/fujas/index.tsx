import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

// Tela provisória: a funcionalidade entra por um PR próprio na branch de migração
// (docs/migracao.md).

const page: PageInfo = {
  title: 'Fujas',
  description:
    'Provas antigas resolvidas, blocos por assunto, simulados e guias de estudo para as P2 e P3 da Poli.',
};

export const generateMetadata = () => pageMetadata(page);

export default function FujasScreen() {
  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Fujas
      </ThemedText>
      <ThemedText>Em construção.</ThemedText>
    </Screen>
  );
}
