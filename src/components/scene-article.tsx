import { StyleSheet, View } from 'react-native';

import { scenes, type SceneName } from '@/art/scenes';
import { MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import { parseMarkdown } from '@/lib/markdown';
import { webClass } from '@/lib/web-class';

import { splitSections } from './article';
import { Blocks } from './markdown';
import { SceneArt } from './scene';
import { Section } from './section';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

// O texto de uma página em que cada seção é um assunto com vida própria: uma faixa por seção, com a cor
// e a cena dela. As cenas seguem a ordem das seções; se o texto ganhar mais seções, elas se repetem.
export function SceneArticle({ source, art }: { source: string; art: SceneName[] }) {
  const { opening, sections } = splitSections(parseMarkdown(source));
  return (
    <>
      {opening.length > 0 && (
        <Section>
          <Blocks blocks={opening} lead />
        </Section>
      )}
      {sections.map((section, index) => {
        const scene = art[index % art.length];
        return (
          <Toned
            key={section.title}
            tone={scenes[scene].wall}
            classes={['live', index % 2 === 1 && 'scene-article-odd']}>
            <View style={[styles.band, webClass('scene-article')]}>
              <View style={[styles.side, webClass('scene-article-side')]}>
                <ThemedText
                  type="subtitle"
                  role="heading"
                  aria-level={2}
                  style={webClass('scene-article-title')}>
                  {section.title}
                </ThemedText>
                <View style={webClass('scene-article-art')}>
                  <SceneArt name={scene} />
                </View>
              </View>
              <View style={[styles.text, webClass('scene-article-text')]}>
                <Blocks blocks={section.blocks} />
              </View>
            </View>
          </Toned>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  band: {
    width: '100%',
    maxWidth: MaxContentWidth + PageMargin * 2,
    alignSelf: 'center',
    paddingHorizontal: PageMargin,
    paddingTop: 40,
  },
  side: {
    gap: Spacing.four,
  },
  text: {
    paddingVertical: Spacing.four,
  },
});
