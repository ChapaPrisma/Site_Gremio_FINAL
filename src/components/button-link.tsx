import { Link, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

// Link com cara de botão: o próximo passo de uma seção. "outline" é a segunda opção ao lado dele.
export function ButtonLink({
  href,
  children,
  outline = false,
}: {
  href: Href;
  children: string;
  outline?: boolean;
}) {
  const theme = useTheme();
  return (
    <Link
      href={href}
      style={[
        styles.button,
        outline
          ? { borderColor: theme.link, color: theme.link }
          : { borderColor: theme.accent, backgroundColor: theme.accent, color: theme.onAccent },
        webClass('button-link', outline && 'button-link-outline'),
      ]}>
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    borderWidth: 3,
    paddingVertical: 13,
    paddingHorizontal: 22,
    fontFamily: Fonts.bold,
    fontSize: 19,
    lineHeight: 24,
    textAlign: 'center',
  },
});
