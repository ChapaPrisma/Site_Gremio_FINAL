import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { guideItems, PageList } from '@/components/page-list';
import { Scene } from '@/components/scene';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { useCachedData } from '@/hooks/use-cached-data';
import { childrenOf, fetchPages, readCachedPages } from '@/lib/pages';

// A primeira tela do guia, com as páginas de primeiro nível.
// Os textos vêm de public.pages; a lógica está em src/lib/pages.ts.

const page: PageInfo = {
  title: 'Guia',
  description:
    'Guia do Grêmio Politécnico: apoio ao ingressante, cursos e CAs, tradições, extensão e contato.',
};

export const generateMetadata = () => pageMetadata(page);

export default function GuideScreen() {
  const state = useCachedData(fetchPages, readCachedPages);

  return (
    <Screen title="Guia">
      <PageHead title={page.title} />
      <Section split aside={<Scene name="library" />}>
        <DataStatus
          state={state}
          error="Não foi possível carregar o guia. Tente de novo mais tarde."
          offline="Sem conexão: mostrando o guia salvo neste aparelho."
        />
        {state.status === 'ready' && <PageList items={guideItems(childrenOf(state.data, null))} />}
      </Section>
      <Section tone="yellow" title="Sobre o site" split>
        <PageList
          items={[
            {
              key: 'features',
              href: '/guide/features',
              title: 'Funcionalidades',
              description: 'O que o site deve ter.',
            },
            {
              key: 'about',
              href: '/guide/about',
              title: 'Sobre',
              description: 'Como o projeto é mantido.',
            },
            {
              key: 'campus',
              href: '/guide/campus',
              title: 'Campus em 3D',
              description: 'A Cidade Universitária em maquete, com os prédios e os circulares.',
            },
            {
              key: 'pitch',
              href: '/guide/button-football',
              title: 'Futebol de botão',
              description: 'Um campo em que cada botão abre uma página do site.',
            },
          ]}
        />
      </Section>
    </Screen>
  );
}
