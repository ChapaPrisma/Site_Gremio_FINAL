import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { ContentPage } from '@/lib/pages';
import { pageHref } from '@/lib/tools';
import { webClass } from '@/lib/web-class';

import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

export type PageListItem = { key: string; href: Href; title: string; description: string };

// Lista de páginas: o título leva à página, e a linha de baixo explica o que tem nela. Em tela
// larga, duas colunas, sem caixa em volta de cada item.
export function PageList({ items }: { items: PageListItem[] }) {
  return (
    <View role="list" style={[styles.list, webClass('two-columns')]}>
      {items.map((item) => (
        <View key={item.key} role="listitem" style={styles.item}>
          <TextLink href={item.href} type="large">
            {item.title}
          </TextLink>
          <ThemedText themeColor="textSecondary">{item.description}</ThemedText>
        </View>
      ))}
    </View>
  );
}

// As páginas do guia como itens da lista.
export function guideItems(pages: ContentPage[]): PageListItem[] {
  return pages.map((page) => ({
    key: page.slug,
    href: pageHref(page.slug),
    title: page.title,
    description: page.description,
  }));
}

const styles = StyleSheet.create({
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 44,
    rowGap: Spacing.four,
  },
  // A base de 45% impede três colunas; o mínimo faz virar uma só em tela estreita.
  item: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '45%',
    minWidth: 260,
    gap: Spacing.one,
  },
});
