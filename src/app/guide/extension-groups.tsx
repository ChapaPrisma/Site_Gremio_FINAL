import { Link, type Href } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import {
  fetchExtensionGroups,
  groupByArea,
  readCachedExtensionGroups,
  type ExtensionGroup,
} from '@/lib/extension-groups';

// Tela provisória: os grupos de extensão e coletivos da Poli, por área, com os links de cada um.
// Os dados vêm de public.extension_groups (src/lib/extension-groups.ts). O texto sobre extensão e
// a Feira de Extensão ficam na página "extensao" do guia, que aponta para cá.

const page: PageInfo = {
  title: 'Grupos de extensão e coletivos',
  description:
    'Os grupos de extensão e coletivos da Poli, por área: equipes de competição, tecnologia, mercado, impacto social, cultura e coletivos, com o site e as redes de cada um.',
};

export const generateMetadata = () => pageMetadata(page);

export default function ExtensionGroupsScreen() {
  const state = useCachedData(fetchExtensionGroups, readCachedExtensionGroups);
  const areas = state.status === 'ready' ? groupByArea(state.data) : [];

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href={{ pathname: '/guide/[slug]', params: { slug: 'extensao' } }}>
        <ThemedText type="linkPrimary">← Grupos de extensão</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Grupos de extensão e coletivos
      </ThemedText>
      <ThemedText>
        Cada grupo tem o seu jeito de entrar: veja no site ou nas redes dele. Os links abrem fora do
        site.
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        [A CONFERIR: lista, descrições e links vêm do site antigo, que os conferiu em outubro de
        2026 na lista de grupos credenciados da Poli, nos sites dos grupos e no Jornal da USP]
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar os grupos. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando a lista salva neste aparelho.
        </ThemedText>
      )}

      {areas.map(({ area, groups }) => (
        <View key={area} style={styles.area}>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            {area}
          </ThemedText>
          <View role="list" style={styles.list}>
            {groups.map((group) => (
              <Group key={group.slug} group={group} />
            ))}
          </View>
        </View>
      ))}

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Seu grupo não está aqui?
      </ThemedText>
      <ThemedText>
        Fale com o Grêmio pelo{' '}
        <Link href={{ pathname: '/guide/[slug]', params: { slug: 'contato' } }}>
          <ThemedText type="linkPrimary">Contato</ThemedText>
        </Link>{' '}
        para incluir o grupo ou corrigir uma informação. Quando o site tiver contas, cada grupo vai
        poder editar a própria descrição e os links.
      </ThemedText>
    </Screen>
  );
}

function Group({ group }: { group: ExtensionGroup }) {
  return (
    <View role="listitem" style={styles.group}>
      <ThemedText type="smallBold" role="heading" aria-level={3} style={styles.name}>
        {group.name}
      </ThemedText>
      <ThemedText>{group.summary}</ThemedText>
      {group.links.length > 0 && (
        <View style={styles.links}>
          {group.links.map((link) => (
            <Link
              key={link.label}
              href={link.url as Href}
              target="_blank"
              aria-label={`${link.label}: ${group.name}`}>
              <ThemedText type="linkPrimary">{link.label}</ThemedText>
            </Link>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    gap: Spacing.three,
  },
  list: {
    gap: Spacing.three,
  },
  group: {
    gap: Spacing.half,
  },
  name: {
    fontSize: 18,
    lineHeight: 26,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.three,
  },
});
