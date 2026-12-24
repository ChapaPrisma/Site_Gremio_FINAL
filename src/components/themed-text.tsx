import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

export type TextType =
  'default' | 'title' | 'subtitle' | 'heading' | 'lead' | 'bold' | 'small' | 'smallBold' | 'code';

export type ThemedTextProps = TextProps & { type?: TextType; themeColor?: ThemeColor };

const isHeading = (type: TextType) => type === 'title' || type === 'subtitle' || type === 'heading';

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const color = theme[themeColor ?? (isHeading(type) ? 'heading' : 'text')];
  return <Text style={[{ color }, styles[type], webClass(`t-${type}`), style]} {...rest} />;
}

// Na web, os títulos crescem com a tela pelo próprio CSS: o HTML é gerado sem saber a largura dela.
const fluid = (native: TextStyle, web: Record<string, string | number>) =>
  Platform.OS === 'web' ? (web as unknown as TextStyle) : native;

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.heading,
    ...fluid(
      { fontSize: 38, lineHeight: 40, letterSpacing: -1.1 },
      { fontSize: 'clamp(37px, 6vw, 78px)', lineHeight: '1', letterSpacing: '-0.03em' },
    ),
  },
  subtitle: {
    fontFamily: Fonts.heading,
    ...fluid(
      { fontSize: 28, lineHeight: 31, letterSpacing: -0.8 },
      { fontSize: 'clamp(28px, 3.4vw, 42px)', lineHeight: '1.04', letterSpacing: '-0.03em' },
    ),
  },
  heading: {
    fontFamily: Fonts.bold,
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  lead: {
    fontFamily: Fonts.text,
    fontSize: 20,
    lineHeight: 28,
  },
  default: {
    fontFamily: Fonts.text,
    fontSize: 17,
    lineHeight: 26,
  },
  bold: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    lineHeight: 26,
  },
  small: {
    fontFamily: Fonts.text,
    fontSize: 15,
    lineHeight: 22,
  },
  smallBold: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 14,
    lineHeight: 20,
  },
});
