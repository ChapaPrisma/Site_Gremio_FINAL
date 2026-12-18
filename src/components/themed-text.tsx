import {
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

// Abaixo desta largura, o título fica menor, para palavras longas como "Funcionalidades"
// caberem inteiras numa linha em celular pequeno.
const compactWidth = 480;

// Na web, o tamanho do título vem do CSS: o HTML estático é gerado sem saber a largura da
// tela, então o tamanho acompanha a largura (10vw) entre 36 e 48 px.
const webTitle = { fontSize: 'clamp(36px, 10vw, 48px)', lineHeight: '1.1' } as unknown as TextStyle;

function titleSize(windowWidth: number) {
  if (Platform.OS === 'web') return webTitle;
  return windowWidth < compactWidth ? styles.titleCompact : null;
}

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  return (
    <Text
      style={[
        { color: theme[themeColor ?? 'text'] },
        styles[type],
        type === 'title' && titleSize(width),
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  titleCompact: {
    fontSize: 36,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
