import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { ContentPage } from '@/lib/pages';

import { ThemedText } from './themed-text';

// Lista de páginas do guia: o título leva à página, e o resumo explica o que tem nela.
export function PageList({ pages }: { pages: ContentPage[] }) {
  return (
    <View role="list" style={styles.list}>
      {pages.map((page) => (
        <View key={page.slug} role="listitem" style={styles.item}>
          <Link href={{ pathname: '/guide/[slug]', params: { slug: page.slug } }}>
            <ThemedText type="smallBold" style={styles.title}>
              {page.title}
            </ThemedText>
          </Link>
          <ThemedText type="small" themeColor="textSecondary">
            {page.description}
          </ThemedText>
        </View>
      ))}
    </View>
  );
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
