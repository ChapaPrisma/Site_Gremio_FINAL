import type { Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { guideItems, PageList } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { useCachedData } from '@/hooks/use-cached-data';
import { fetchExtensionGroups, readCachedExtensionGroups } from '@/lib/extension-groups';
import { fetchPages, readCachedPages } from '@/lib/pages';
import { searchEntries, synonyms, type SearchEntry } from '@/lib/search';
import {
  campusTools,
  dailyTools,
  newcomerTools,
  screenSlugs,
  sitePages,
  unionTools,
  visitorPages,
  voiceTools,
} from '@/lib/tools';

// Busca e índice do site inteiro: as ferramentas (src/lib/tools.ts), as páginas de texto (com o que
// está escrito nelas) e os grupos de extensão. A lógica está em src/lib/search.ts.

const page: PageInfo = {
  title: 'Busca',
  description:
    'Procure em todo o site do Grêmio Politécnico, ou veja a lista de tudo o que há nele.',
};

export const generateMetadata = () => pageMetadata(page);

const studentTools = [...dailyTools, ...newcomerTools, ...campusTools, ...voiceTools];
const tools = [...studentTools, ...visitorPages, ...unionTools, ...sitePages];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const pages = useCachedData(fetchPages, readCachedPages);
  const groups = useCachedData(fetchExtensionGroups, readCachedExtensionGroups);

  // As que viraram telas já estão entre as ferramentas.
  const texts = (pages.status === 'ready' ? pages.data : []).filter(
    (item) => !screenSlugs.includes(item.slug),
  );
  const entries: SearchEntry[] = [
    ...tools.map((item) => ({ ...item, keywords: synonyms[item.key] })),
    ...guideItems(texts).map((item, index) => ({
      ...item,
      keywords: `${texts[index].body} ${synonyms[item.key] ?? ''}`,
    })),
    ...(groups.status === 'ready' ? groups.data : []).map((group) => ({
      key: `group-${group.slug}`,
      href: (group.links[0]?.url ?? '/guide/extension-groups') as Href,
      title: group.name,
      description: group.summary,
      keywords: 'grupo de extensão',
    })),
  ];
  const results = searchEntries(entries, query);
  const searching = query.trim().length > 0;

  return (
    <Screen title="Busca" back={{ href: '/', label: 'Início' }}>
      <PageHead title={page.title} />
      <Section tone="yellow">
        <View style={styles.field}>
          <TextField
            label="O que você procura?"
            value={query}
            onChangeText={setQuery}
            inputMode="search"
            autoCorrect={false}
            placeholder="Bandejão, sala livre, estágio"
          />
        </View>
        <ThemedText role="status">
          {searching
            ? results.length === 0
              ? 'Nada encontrado. Tente outra palavra, um destes, ou olhe a lista abaixo.'
              : results.length === 1
                ? '1 resultado'
                : `${results.length} resultados`
            : 'A busca acontece no seu aparelho: o que você digita não é enviado.'}
        </ThemedText>
        {results.length > 0 && <PageList items={results.slice(0, 20)} />}
        {searching && results.length === 0 && <PageList items={dailyTools.slice(0, 4)} />}
      </Section>
      <Section title="Para o aluno" split>
        <PageList items={studentTools} />
      </Section>
      <Section tone="ice" title="O Grêmio" split>
        <PageList items={[...visitorPages, ...unionTools]} />
      </Section>
      <Section title="O site" split>
        <PageList items={sitePages} />
      </Section>
      {/* Por último: vem do banco, e em outro lugar empurraria os links de baixo ao chegar. */}
      <Section tone="ice" title="Para ler" split>
        <PageList items={guideItems(texts)} />
        <DataStatus state={pages} error="Não foi possível carregar as páginas de texto." inline />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    maxWidth: 640,
  },
});
