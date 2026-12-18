import { Link } from 'expo-router';

import { PageHead } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

// Aparece para qualquer endereço que não existe. Na web, o build copia esta página
// para 404.html, que é o arquivo que o GitHub Pages mostra nesses casos.
// Sem generateMetadata: o Expo não a chama nesta rota. O título vem do PageHead,
// quando a página carrega; buscadores não indexam 404, então não faz falta descrição.
export default function NotFoundScreen() {
  return (
    <Screen>
      <PageHead title="Página não encontrada" />
      <ThemedText type="title" role="heading" aria-level={1}>
        Página não encontrada
      </ThemedText>
      <ThemedText>
        Este endereço não existe ou mudou de lugar. O site ainda está em construção, então algumas
        páginas vão aparecer aos poucos.
      </ThemedText>
      <ThemedText>
        <Link href="/">
          <ThemedText type="linkPrimary">Voltar para o início</ThemedText>
        </Link>
      </ThemedText>
    </Screen>
  );
}
