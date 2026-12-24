import { usePathname, type Href } from 'expo-router';
import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import {
  campusTools,
  dailyTools,
  newcomerTools,
  pageHref,
  sitePages,
  unionTools,
  visitorPages,
  voiceTools,
} from '@/lib/tools';
import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';
import { TextLink } from './text-link';

const file = require('@/assets/images/building.webp') as { uri: string } | string;
const drawing = typeof file === 'string' ? file : file.uri;

type FooterLink = { href: Href; title: string };
const text = (slug: string, title: string): FooterLink => ({ href: pageHref(slug), title });

// O índice do site, por público, em toda página. As ferramentas saem de src/lib/tools.ts; as páginas
// de texto entram à mão, só as principais: a lista inteira está na Busca.
const columns: { title: string; links: FooterLink[] }[] = [
  { title: 'No dia a dia', links: [...dailyTools, ...voiceTools] },
  {
    title: 'Vida na Poli',
    links: [
      ...newcomerTools,
      ...campusTools,
      text('cursos', 'Cursos e CAs'),
      text('tradicoes', 'Tradições'),
      text('minerva', 'Minerva'),
    ],
  },
  {
    title: 'O Grêmio',
    links: [
      ...visitorPages,
      ...unionTools,
      text('servicos', 'Serviços'),
      text('jornal', 'Jornal O Politécnico'),
      text('contato', 'Contato'),
    ],
  },
];

export function SiteFooter() {
  // O Início e O Grêmio já mostram a gravura no meio da página.
  const drawn = ['/', '/union'].includes(usePathname());
  return (
    <View role="contentinfo" style={[styles.footer, webClass('tone-brand', 'footer')]}>
      <View style={styles.inner}>
        <View style={[styles.columns, webClass('footer-columns')]}>
          {columns.map((column) => (
            <View key={column.title} style={styles.column}>
              <ThemedText type="heading" role="heading" aria-level={2}>
                {column.title}
              </ThemedText>
              <View role="list">
                {column.links.map((link) => (
                  <View key={link.title} role="listitem">
                    <TextLink href={link.href} style={[styles.link, webClass('footer-link')]}>
                      {link.title}
                    </TextLink>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
        <View style={styles.bottom}>
          <View style={styles.text}>
            <ThemedText>
              O Grêmio Politécnico representa os alunos da Escola Politécnica da USP desde 1903.
            </ThemedText>
            <View style={styles.links}>
              {sitePages.map((page) => (
                <TextLink key={page.key} href={page.href} type="strong">
                  {page.title}
                </TextLink>
              ))}
            </View>
          </View>
          {!drawn &&
            createElement('img', {
              src: drawing,
              alt: 'Desenho antigo do prédio do Grêmio Politécnico',
              className: 'footer-drawing',
              loading: 'lazy',
              width: 900,
              height: 470,
            })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingHorizontal: PageMargin,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingTop: 52,
  },
  columns: {
    gap: Spacing.five,
  },
  column: {
    gap: Spacing.two,
  },
  link: {
    fontSize: 17,
    lineHeight: 24,
    paddingVertical: 5,
  },
  bottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    columnGap: 48,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 280,
    maxWidth: 440,
    paddingVertical: 40,
    gap: Spacing.three,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    rowGap: Spacing.two,
  },
});
