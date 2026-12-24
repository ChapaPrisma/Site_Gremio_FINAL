import { NotFound } from '@/components/not-found';
import { PageHead } from '@/components/page-head';
import { Screen } from '@/components/screen';

// Aparece para qualquer endereço que não existe. Na web, o build copia esta página
// para 404.html, que é o arquivo que o GitHub Pages mostra nesses casos.
// Sem generateMetadata: o Expo não a chama nesta rota. O título vem do PageHead,
// quando a página carrega; buscadores não indexam 404, então não faz falta descrição.
export default function NotFoundScreen() {
  return (
    <Screen title="Página não encontrada">
      <PageHead title="Página não encontrada" />
      <NotFound href="/" label="Voltar para o início" />
    </Screen>
  );
}
