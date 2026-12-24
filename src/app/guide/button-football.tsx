import { ButtonFootball } from '@/components/button-football';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';

const page: PageInfo = {
  title: 'Futebol de botão',
  description:
    'Um campo de futebol de botão em que cada botão é uma página do site do Grêmio Politécnico.',
};

export const generateMetadata = () => pageMetadata(page);

export default function ButtonFootballScreen() {
  return (
    <Screen
      title="Futebol de botão"
      back={{ href: '/guide', label: 'Aluno' }}
      cover={{ tone: 'green' }}>
      <PageHead title={page.title} />
      <Section>
        <ThemedText type="lead">
          Puxe um botão para trás e solte para chutar. Cada botão também é uma página: um toque
          abre.
        </ThemedText>
        <ButtonFootball />
      </Section>
    </Screen>
  );
}
