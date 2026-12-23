import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

// Botão em forma de etiqueta: aba, opção de filtro, caixa de marcar ou ação simples.
// Usado em Salas e grade e no banco de questões do Fuja. (A Agenda tem uma cópia própria, anterior a este componente.)
export function Chip({
  children,
  role,
  selected = false,
  disabled = false,
  label,
  onPress,
}: {
  children: ReactNode;
  role: 'tab' | 'radio' | 'checkbox' | 'button';
  selected?: boolean;
  disabled?: boolean;
  // Nome acessível, quando o texto visível não basta ("Tirar PCS3110").
  label?: string;
  onPress: () => void;
}) {
  const state =
    role === 'tab'
      ? { 'aria-selected': selected }
      : role === 'radio' || role === 'checkbox'
        ? { 'aria-checked': selected }
        : {};
  return (
    <Pressable
      role={role}
      aria-label={label}
      {...state}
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
