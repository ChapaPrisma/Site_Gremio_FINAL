import { useContext, type Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { Fonts, Spacing, TouchTarget } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';

// Campo de texto com o rótulo sempre visível, a dica acima e o erro abaixo dele.
export function TextField({
  label,
  hint,
  error,
  style,
  inputRef,
  ...input
}: {
  label: string;
  hint?: string;
  error?: string | null;
  // Para levar o cursor até o campo que falta.
  inputRef?: Ref<TextInputInstance>;
} & Omit<TextInputProps, 'aria-label'>) {
  const theme = useTheme();
  const tone = useContext(ToneContext);
  return (
    <View style={styles.field}>
      <ThemedText type="bold" themeColor="heading">
        {label}
      </ThemedText>
      {hint && (
        <ThemedText type="small" themeColor="textSecondary">
          {hint}
        </ThemedText>
      )}
      <TextInput
        ref={inputRef}
        aria-label={label}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: error ? theme.danger : theme.border,
            // Dentro de uma faixa colorida, o campo é a superfície clara dela.
            backgroundColor: tone ? theme.backgroundElement : theme.background,
          },
          webClass('input'),
          input.multiline && styles.multiline,
          style,
        ]}
        {...input}
      />
      {error && (
        <ThemedText type="smallBold" themeColor="danger" role="alert">
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
    maxWidth: 560,
    width: '100%',
  },
  input: {
    minHeight: TouchTarget,
    borderWidth: 2,
    borderRadius: 0,
    paddingVertical: Spacing.two,
    paddingHorizontal: 14,
    fontFamily: Fonts.text,
    fontSize: 17,
  },
  multiline: {
    minHeight: 150,
    textAlignVertical: 'top',
  },
});
