import Head from 'expo-router/head';

const siteName = 'Grêmio Politécnico';

// Endereço completo, porque os aplicativos de mensagem buscam a imagem por conta própria. Se o site
// mudar de domínio, mude aqui. O arquivo é public/og.png, de 1200 por 630.
const shareImage = 'https://chapaprisma.github.io/Site_Gremio_FINAL/og.png';

export type PageInfo = {
  // Nome da página; sem ele, o título é só o nome do site.
  title?: string;
  // Resumo da página para buscadores e para a prévia de links compartilhados.
  description: string;
};

function fullTitle(title?: string) {
  return title ? `${title} · ${siteName}` : siteName;
}

// Metadados que o build grava no HTML de cada página (título, descrição e cartão de
// compartilhamento). Toda rota de src/app exporta:
//   export const generateMetadata = () => pageMetadata(page);
// O Expo chama essa função no `expo export`; o navegador e o app não a usam.
export function pageMetadata({ title, description }: PageInfo) {
  return {
    title: fullTitle(title),
    description,
    openGraph: {
      title: fullTitle(title),
      description,
      type: 'website',
      locale: 'pt_BR',
      siteName,
      images: [{ url: shareImage, width: 1200, height: 630 }],
    },
  };
}

// Atualiza o título da aba quando a pessoa navega entre páginas sem recarregar.
// No app não aparece: no Android não faz nada e no iOS só alimenta recursos do sistema.
export function PageHead({ title }: Pick<PageInfo, 'title'>) {
  return (
    <Head>
      <title>{fullTitle(title)}</title>
    </Head>
  );
}
