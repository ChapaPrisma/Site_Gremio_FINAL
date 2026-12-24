import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { guideItems, PageList } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { useCachedData } from '@/hooks/use-cached-data';
import { childrenOf, fetchPages, readCachedPages } from '@/lib/pages';
import { dailyTools, newcomerTools, unionTools } from '@/lib/tools';

// O índice do site: tudo o que não está nas abas. As ferramentas vêm de src/lib/tools.ts e as
// páginas de texto, de public.pages (as de primeiro nível; as outras ficam dentro delas).

const page: PageInfo = {
  title: 'Guia',
  description:
    'Tudo o que há no site do Grêmio Politécnico: salas, circulares, disciplinas, grupos de extensão, cursos, tradições e contato.',
};

export const generateMetadata = () => pageMetadata(page);

// Quem procura uma destas acabou de entrar. As outras páginas falam do Grêmio e da Poli.
const newcomerPages = ['ingressante', 'cursos'];

export default function GuideScreen() {
  const state = useCachedData(fetchPages, readCachedPages);
  // "extensao" sai daqui: a lista de grupos, logo acima, aponta para ela.
  const pages = (state.status === 'ready' ? childrenOf(state.data, null) : []).filter(
    (item) => item.slug !== 'extensao',
  );
  const forNewcomers = (slug: string) => newcomerPages.includes(slug);

  return (
    <Screen title="Guia">
      <PageHead title={page.title} />
      <Section tone="yellow" title="No dia a dia" split>
        <PageList items={dailyTools} />
      </Section>
      <Section title="Quem está chegando" split>
        <PageList
          items={[...newcomerTools, ...guideItems(pages.filter((item) => forNewcomers(item.slug)))]}
        />
        <DataStatus
          state={state}
          error="Não foi possível carregar as páginas de texto do guia."
          offline="Sem conexão: mostrando o guia salvo neste aparelho."
        />
      </Section>
      <Section tone="ice" title="O Grêmio e a Poli" split>
        <PageList
          items={[...guideItems(pages.filter((item) => !forNewcomers(item.slug))), ...unionTools]}
        />
      </Section>
      <Section title="Sobre o site" split>
        <PageList
          items={[
            {
              key: 'about',
              href: '/guide/about',
              title: 'Sobre',
              description: 'Como o site é mantido e o que ainda falta fazer.',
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
