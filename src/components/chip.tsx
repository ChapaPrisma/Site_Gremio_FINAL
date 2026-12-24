import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { icon } from '@/art/icons';
import { Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ThemedText } from './themed-text';

// Botão de escolha: aba, opção de filtro, caixa de marcar ou ação simples. Contorno azul; o
// escolhido fica cheio.
export function Chip({
  children,
  role,
  selected = false,
  disabled = false,
  label,
  color,
  art,
  detail,
  onPress,
}: {
  children: ReactNode;
  role: 'tab' | 'radio' | 'checkbox' | 'button';
  selected?: boolean;
  disabled?: boolean;
  // Nome acessível, quando o texto visível não basta ("Tirar PCS3110").
  label?: string;
  // Bolinha com a cor que a opção tem no mapa.
  color?: string;
  // Desenho pequeno antes do texto: o azulejo da trilha.
  art?: string;
  // Segunda linha, em corpo maior: o dia do mês embaixo do dia da semana.
  detail?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const state =
    role === 'tab'
      ? { 'aria-selected': selected }
      : role === 'radio' || role === 'checkbox'
        ? { 'aria-checked': selected }
        : {};
  const textColor = selected ? 'onSelected' : 'link';
  return (
    <Pressable
      role={role}
      aria-label={label}
      {...state}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { borderColor: selected ? theme.selected : theme.border },
        selected && { backgroundColor: theme.selected },
        detail !== undefined && styles.tall,
        webClass('chip', selected && 'chip-on'),
        (pressed || disabled) && styles.dim,
      ]}>
      {role === 'checkbox' && (
        <View style={[styles.box, { borderColor: selected ? theme.onSelected : theme.border }]}>
          {selected && (
            <Art svg={icon('check')} color={theme.onSelected} style={StyleSheet.absoluteFill} />
          )}
        </View>
      )}
      {color && (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: color,
              borderColor: selected ? theme.onSelected : theme.border,
            },
          ]}
        />
      )}
      {art && <Art svg={art} style={styles.art} />}
      <ThemedText type={detail === undefined ? 'smallBold' : 'small'} themeColor={textColor}>
        {children}
      </ThemedText>
      {detail !== undefined && (
        <ThemedText type="heading" themeColor={textColor}>
          {detail}
        </ThemedText>
      )}
    </Pressable>
  );
}

// Um grupo de opções na mesma linha, com o nome do que se escolhe para o leitor de tela.
export function ChipGroup({
  children,
  role,
  label,
}: {
  children: ReactNode;
  role?: 'tablist' | 'radiogroup';
  label?: string;
}) {
  return (
    <View style={styles.group} role={role} aria-label={label}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // Dentro de outra linha, o grupo quebra em vez de passar da tela.
    flexShrink: 1,
    gap: Spacing.two,
  },
  chip: {
    minHeight: TouchTarget,
    minWidth: TouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 2,
    paddingVertical: Spacing.two,
    paddingHorizontal: 14,
  },
  tall: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 0,
    // Do tamanho do maior dia da semana: os dias ficam em colunas iguais.
    minWidth: 104,
  },
  box: {
    width: 20,
    height: 20,
    borderWidth: 2,
  },
  art: {
    width: 22,
    height: 22,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
  },
  dim: {
    opacity: 0.6,
  },
});
