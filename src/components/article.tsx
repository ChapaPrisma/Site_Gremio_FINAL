import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { parseMarkdown, toPlainText, type Block } from '@/lib/markdown';

import { Blocks } from './markdown';
import { RuledRow } from './ruled-row';

// O texto de uma página do banco, para ler na tela larga: a abertura maior e, depois, cada seção numa
// linha, com o título de um lado e o texto do outro.
export function Article({ source }: { source: string }) {
  const { opening, sections } = splitSections(parseMarkdown(source));
  return (
    <View style={styles.root}>
      {opening.length > 0 && <Blocks blocks={opening} lead />}
      <View>
        {sections.map((section) => (
          <RuledRow key={section.title} title={section.title}>
            <Blocks blocks={section.blocks} />
          </RuledRow>
        ))}
      </View>
    </View>
  );
}

// A abertura e as seções (h2) de um texto.
export function splitSections(blocks: Block[]) {
  const opening: Block[] = [];
  const sections: { title: string; blocks: Block[] }[] = [];
  for (const block of blocks) {
    if (block.type === 'heading' && block.level === 2) {
      sections.push({ title: toPlainText(block.content), blocks: [] });
    } else {
      (sections.at(-1)?.blocks ?? opening).push(block);
    }
  }
  return { opening, sections };
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.five,
  },
});
