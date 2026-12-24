import { ButtonFootball } from '@/components/button-football';
import { PageHead } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';

// Aparece para qualquer endereço que não existe. Na web, o build copia esta página
// para 404.html, que é o arquivo que o GitHub Pages mostra nesses casos.
// Sem generateMetadata: o Expo não a chama nesta rota. O título vem do PageHead,
// quando a página carrega; buscadores não indexam 404, então não faz falta descrição.
export default function NotFoundScreen() {
  return (
    <Screen title="Página não encontrada">
      <PageHead title="Página não encontrada" />
      <Section>
        <ThemedText type="lead">
          Este endereço não existe ou mudou de lugar.{' '}
          <TextLink href="/">Voltar para o início</TextLink>
        </ThemedText>
        <ThemedText>
          Ou escolha pelo campo: cada botão abre uma página. Toque num deles, ou puxe para trás e
          solte para chutar.
        </ThemedText>
        <ButtonFootball />
      </Section>
    </Screen>
  );
}
