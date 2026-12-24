import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

// Todo link do site: sublinhado, na cor de link da faixa em que está. "https://" abre em outra aba.
export function TextLink({
  href,
  children,
  type = 'inline',
  label,
  onPress,
  style,
}: {
  href: Href;
  children: ReactNode;
  // inline: no meio de uma frase, do tamanho dela. strong: sozinho numa linha. large: nome de uma
  // página ou grupo numa lista.
  type?: 'inline' | 'strong' | 'large';
  // Nome acessível, quando o texto visível se repete na página ("Instagram: Projeto Jupiter").
  label?: string;
  onPress?: () => void;
  style?: StyleProp<TextStyle>;
}) {
  const theme = useTheme();
  const external = typeof href === 'string' && href.startsWith('https://');
  return (
    <Link
      href={href}
      target={external ? '_blank' : undefined}
      aria-label={label}
      onPress={onPress}
      style={[
        { color: theme.link },
        styles.base,
        styles[type],
        webClass('link', `link-${type}`),
        style,
      ]}>
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({
  base: {
    textDecorationLine: 'underline',
  },
  inline: {
    fontFamily: Fonts.semibold,
  },
  strong: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    lineHeight: 26,
    // Área de toque de 44 px sem mudar o ritmo das linhas.
    paddingVertical: 9,
    marginVertical: -9,
    alignSelf: 'flex-start',
  },
  large: {
    fontFamily: Fonts.bold,
    fontSize: 23,
    lineHeight: 27,
    letterSpacing: -0.4,
    paddingVertical: 9,
    marginVertical: -9,
    alignSelf: 'flex-start',
  },
});
