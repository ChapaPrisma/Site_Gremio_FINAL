import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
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
        <RuledRow title="Quem cuida">
          <ThemedText>
            O Grêmio Politécnico. Achou um erro ou quer ajudar? Fale pelo{' '}
            <TextLink href={{ pathname: '/guide/[slug]', params: { slug: 'contato' } }}>
              Contato
            </TextLink>
            .
          </ThemedText>
        </RuledRow>
        <RuledRow title="Como o site muda">
          <ThemedText>
            Toda mudança entra com um resumo do que mudou e por quê. As escolhas maiores ficam
            escritas junto com o código, para a próxima gestão entender o site sem depender de quem
            já saiu.
          </ThemedText>
        </RuledRow>
        <RuledRow title="O que ainda falta">
          <ThemedText>
            A lista do que o site e o app devem ter está em{' '}
            <TextLink href="/guide/features">Funcionalidades</TextLink>.
          </ThemedText>
        </RuledRow>
      </Section>
    </Screen>
  );
}
