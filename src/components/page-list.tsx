import { Link, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { ContentPage } from '@/lib/pages';

import { ThemedText } from './themed-text';

export type PageListItem = { key: string; href: Href; title: string; description: string };

// Lista de páginas: o título leva à página, e a linha de baixo explica o que tem nela.
// Serve ao guia e às matérias do Fuja.
export function PageList({ items }: { items: PageListItem[] }) {
  return (
    <View role="list" style={styles.list}>
      {items.map((item) => (
        <View key={item.key} role="listitem" style={styles.item}>
          <Link href={item.href}>
            <ThemedText type="smallBold" style={styles.title}>
              {item.title}
            </ThemedText>
          </Link>
          <ThemedText type="small" themeColor="textSecondary">
            {item.description}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

// As páginas do guia como itens da lista.
export function guideItems(pages: ContentPage[]): PageListItem[] {
  return pages.map((page) => ({
    key: page.slug,
    href: { pathname: '/guide/[slug]', params: { slug: page.slug } },
    title: page.title,
    description: page.description,
  }));
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.half,
  },
  title: {
    fontSize: 18,
    lineHeight: 26,
    color: '#3c87f7',
    textDecorationLine: 'underline',
  },
});
