import { Link, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { parseMarkdown, type Inline } from '@/lib/markdown';

import { ThemedText } from './themed-text';

// Desenha o texto das páginas de conteúdo. A leitura do Markdown está em src/lib/markdown.ts;
// a aparência é provisória e muda com a identidade visual.
export function Markdown({ source }: { source: string }) {
  return (
    <View style={styles.root}>
      {parseMarkdown(source).map((block, index) => {
        if (block.type === 'heading') {
          return (
            <ThemedText
              key={index}
              type={block.level === 2 ? 'subtitle' : 'smallBold'}
              role="heading"
              aria-level={block.level}
              style={block.level === 2 ? styles.section : undefined}>
              <InlineText content={block.content} />
            </ThemedText>
          );
        }
        if (block.type === 'list') {
          return (
            <View key={index} role="list" style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <ThemedText key={itemIndex} role="listitem">
                  {'•  '}
                  <InlineText content={item} />
                </ThemedText>
              ))}
            </View>
          );
        }
        return (
          <ThemedText key={index}>
            <InlineText content={block.content} />
          </ThemedText>
        );
      })}
    </View>
  );
}

// Trechos dentro de um bloco: Text simples, que herda tamanho e cor do bloco.
function InlineText({ content }: { content: Inline[] }) {
  return content.map((part, index) => {
    const style = part.bold ? styles.bold : undefined;
    if (part.type === 'text') {
      return (
        <Text key={index} style={style}>
          {part.text}
        </Text>
      );
    }
    // Rotas do site ("/menu") navegam dentro do app; o resto abre no navegador.
    return (
      <Link key={index} href={part.href as Href}>
        <Text style={[styles.link, style]}>{part.text}</Text>
      </Link>
    );
  });
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.three,
  },
  section: {
    fontSize: 24,
    lineHeight: 32,
    marginTop: Spacing.two,
  },
  list: {
    gap: Spacing.one,
  },
  bold: {
    fontWeight: 700,
  },
  link: {
    color: '#3c87f7',
    textDecorationLine: 'underline',
  },
});
