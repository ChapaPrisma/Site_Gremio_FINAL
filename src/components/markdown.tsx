import type { Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Fonts, MaxTextWidth, Spacing } from '@/constants/theme';
import { parseMarkdown, toPlainText, type Block, type Inline } from '@/lib/markdown';

import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

// Desenha o texto das páginas de conteúdo. A leitura do Markdown está em src/lib/markdown.ts.
export function Markdown({ source }: { source: string }) {
  return <Blocks blocks={parseMarkdown(source)} />;
}

// Os blocos já lidos. "lead": o primeiro parágrafo em corpo maior, para abrir a página.
export function Blocks({ blocks, lead = false }: { blocks: Block[]; lead?: boolean }) {
  return (
    <View style={styles.root}>
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <ThemedText
              key={index}
              type={block.level === 2 ? 'subtitle' : 'heading'}
              role="heading"
              aria-level={block.level}
              style={index > 0 && (block.level === 2 ? styles.section : styles.subsection)}>
              <InlineText content={block.content} />
            </ThemedText>
          );
        }
        if (block.type === 'list') {
          return (
            <View key={index} role="list" style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={itemIndex} role="listitem" style={styles.item}>
                  <ThemedText aria-hidden>{'•'}</ThemedText>
                  <ThemedText style={styles.itemText}>
                    <InlineText content={item} />
                  </ThemedText>
                </View>
              ))}
            </View>
          );
        }
        // Um recado para quem mantém o site ("[A PREENCHER: ...]") não compete com o texto.
        const note = /^\[A (PREENCHER|CONFERIR)/.test(toPlainText(block.content));
        return (
          <ThemedText
            key={index}
            type={note ? 'small' : lead && index === 0 ? 'lead' : 'default'}
            themeColor={note ? 'textSecondary' : undefined}>
            <InlineText content={block.content} />
          </ThemedText>
        );
      })}
    </View>
  );
}

// Trechos dentro de um bloco: Text simples, que herda tamanho e cor do bloco.
function InlineText({ content }: { content: Inline[] }) {
  return content.map((part, index) =>
    part.type === 'text' ? (
      <Text key={index} style={part.bold && styles.bold}>
        {part.text}
      </Text>
    ) : (
      // Rotas do site ("/menu") navegam dentro do app; o resto abre no navegador.
      <TextLink key={index} href={part.href as Href} style={part.bold && styles.bold}>
        {part.text}
      </TextLink>
    ),
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.three,
    maxWidth: MaxTextWidth,
  },
  section: {
    marginTop: Spacing.four,
  },
  subsection: {
    marginTop: Spacing.two,
  },
  list: {
    gap: Spacing.two,
  },
  item: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  itemText: {
    flex: 1,
  },
  bold: {
    fontFamily: Fonts.bold,
  },
});
