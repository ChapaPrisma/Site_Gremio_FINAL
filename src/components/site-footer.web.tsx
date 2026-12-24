import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

const file = require('@/assets/images/building.webp') as { uri: string } | string;
const drawing = typeof file === 'string' ? file : file.uri;

export function SiteFooter() {
  return (
    <View role="contentinfo" style={[styles.footer, webClass('tone-brand', 'footer')]}>
      <View style={styles.inner}>
        <View style={styles.text}>
          <ThemedText>
            O Grêmio Politécnico representa os alunos da Escola Politécnica da USP.
          </ThemedText>
          <View style={styles.links}>
            <TextLink
              href={{ pathname: '/guide/[slug]', params: { slug: 'contato' } }}
              type="strong">
              Contato
            </TextLink>
            <TextLink href="/guide/about" type="strong">
              Sobre o site
            </TextLink>
          </View>
        </View>
        {createElement('img', {
          src: drawing,
          alt: 'Desenho antigo do prédio do Grêmio Politécnico',
          className: 'footer-drawing',
          loading: 'lazy',
          width: 900,
          height: 470,
        })}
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
    gap: Spacing.four,
  },
});
