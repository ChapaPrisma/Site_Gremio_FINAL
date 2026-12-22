import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

// Botão em forma de etiqueta: opção de filtro (radio) ou ação simples (button). A agenda tem
// uma cópia igual dentro de src/app/agenda.tsx; dá para trocá-la por esta.
export function Chip({
  children,
  role,
  selected = false,
  disabled = false,
  label,
  onPress,
}: {
  children: ReactNode;
  role: 'radio' | 'button';
  selected?: boolean;
  disabled?: boolean;
  // Nome acessível, quando o texto visível não basta.
  label?: string;
  onPress: () => void;
}) {
  const state = role === 'radio' ? { 'aria-checked': selected } : {};
  return (
    <Pressable
      role={role}
      {...state}
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => (pressed || disabled) && styles.dim}>
      <ThemedView type={selected ? 'backgroundSelected' : 'backgroundElement'} style={styles.chip}>
        <ThemedText type="small" themeColor={selected ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  dim: {
    opacity: 0.6,
  },
});
