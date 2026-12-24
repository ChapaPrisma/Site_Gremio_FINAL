import { ButtonLink } from '@/components/button-link';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';

const page: PageInfo = {
  title: 'Sobre',
  description:
    'Quem mantém o site do Grêmio Politécnico, como ele muda, o que faz com os seus dados e o que ainda falta.',
};

export const generateMetadata = () => pageMetadata(page);

export default function AboutScreen() {
  return (
    <Screen title="Sobre" back={{ href: '/', label: 'Início' }} cover="builder">
      <PageHead title={page.title} />
      <Section>
        <RuledRow title="Quem cuida">
          <ThemedText>
            O Grêmio Politécnico. Achou um erro ou quer ajudar? Fale pelo{' '}
            <TextLink href={{ pathname: '/union/[slug]', params: { slug: 'contato' } }}>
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
        <RuledRow title="Quem ajudou a fazer">
          <ThemedText>
            Alunos que abriram o caminho até os sistemas da USP, quem guarda as fotos e as histórias
            da Poli e quem publica os dados que aparecem aqui.
          </ThemedText>
          <ButtonLink href="/guide/credits" outline>
            Ver os créditos
          </ButtonLink>
        </RuledRow>
        <RuledRow title="Os seus dados">
          <ThemedText>
            Dá para usar o site inteiro sem se identificar. O que você marca, como os passos do
            Manual do bixo e a sua grade, fica só no seu aparelho.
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
