import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { MaxTextWidth, PageMargin, Spacing } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme } from '@/hooks/use-theme';

import { IconButton } from './icon-button';
import { ThemedText } from './themed-text';

// Janela por cima da tela, para o detalhe de uma coisa ou uma escolha longa. Fecha no botão, fora
// dela e com Esc (ou o voltar do Android), que o Modal do React Native já trata.
export function Dialog({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  // Fica sempre à vista, embaixo do conteúdo que rola.
  footer?: ReactNode;
  children: ReactNode;
}) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  return (
    <Modal
      visible
      transparent
      animationType={reduced ? 'none' : 'fade'}
      onRequestClose={onClose}
      aria-label={title}>
      <View style={styles.backdrop}>
        <Pressable
          aria-hidden
          tabIndex={-1}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, styles.shade]}
        />
        <View
          style={[styles.panel, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <View style={styles.head}>
            <ThemedText type="subtitle" role="heading" aria-level={2} style={styles.title}>
              {title}
            </ThemedText>
            <IconButton name="close" label="Fechar" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={styles.body}>{children}</ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: PageMargin,
  },
  shade: {
    backgroundColor: 'rgba(7, 10, 38, 0.6)',
  },
  panel: {
    width: '100%',
    maxWidth: MaxTextWidth,
    maxHeight: '100%',
    borderWidth: 2,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    padding: PageMargin,
  },
  title: {
    flex: 1,
  },
  body: {
    gap: Spacing.three,
    paddingHorizontal: PageMargin,
    paddingBottom: PageMargin,
  },
  footer: {
    padding: PageMargin,
    paddingTop: Spacing.three,
  },
});
