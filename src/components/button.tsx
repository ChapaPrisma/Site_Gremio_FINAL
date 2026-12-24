import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';

// A ação principal de uma tela. Uma por seção: as outras são Chip.
export function Button({
  children,
  disabled = false,
  onPress,
}: {
  children: ReactNode;
  disabled?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled}
      aria-disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: disabled ? theme.backgroundSelected : theme.accent },
        webClass('button'),
        pressed && styles.pressed,
      ]}>
      <ThemedText style={styles.text} themeColor={disabled ? 'textSecondary' : 'onAccent'}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  text: {
    fontFamily: Fonts.bold,
    fontSize: 19,
    lineHeight: 24,
  },
  pressed: {
    opacity: 0.75,
  },
});
