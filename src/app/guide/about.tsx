import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';

const page: PageInfo = {
  title: 'Sobre',
  description: 'Como o site do Grêmio Politécnico é mantido e como as decisões são registradas.',
};

export const generateMetadata = () => pageMetadata(page);

export default function AboutScreen() {
  return (
    <Screen title="Sobre" back={{ href: '/guide', label: 'Guia' }}>
      <PageHead title={page.title} />
      <Section>
        <RuledRow title="Como o site muda">
          <ThemedText>
            O código fica no GitHub. Toda mudança entra por pull request, com um resumo, e as que
            importam para quem usa ou mantém o site ganham uma linha no changelog.
          </ThemedText>
        </RuledRow>
        <RuledRow title="Como as decisões são registradas">
          <ThemedText>
            Escolhas de tecnologia, hospedagem e organização ficam em docs/decisoes, no repositório,
            com o que foi decidido e por quê. Assim, a próxima gestão entende o estado do projeto
            sem depender de quem já saiu.
          </ThemedText>
        </RuledRow>
      </Section>
    </Screen>
  );
}
