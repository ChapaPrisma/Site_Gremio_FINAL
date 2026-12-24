import { Link, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { scenes, type SceneName } from '@/art/scenes';
import { Spacing } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { SceneArt } from './scene';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

export type SceneLink = { href: Href; scene: SceneName; title: string; text: string };

// Páginas apresentadas pela cena delas: o quadro inteiro é o link.
export function SceneLinks({ items }: { items: SceneLink[] }) {
  // Fileiras de três; o que sobra vai para fileiras de dois, no começo.
  const pairs = [0, 4, 2][items.length % 3];
  return (
    <View role="list" style={[styles.grid, webClass('scene-links')]}>
      {items.map((item, index) => (
        <Toned
          key={item.title}
          tone={scenes[item.scene].wall}
          role="listitem"
          style={styles.item}
          classes={['scene-link', index < pairs && 'scene-link-half']}>
          <Link href={item.href} style={[styles.link, webClass('scene-link-body', 'live')]}>
            <View style={styles.text}>
              <ThemedText type="heading" style={webClass('scene-link-title')}>
                {item.title}
              </ThemedText>
              {item.text !== '' && <ThemedText>{item.text}</ThemedText>}
            </View>
            <View style={[styles.art, webClass('scene-link-art')]}>
              <SceneArt name={item.scene} />
            </View>
          </Link>
        </Toned>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: Spacing.three,
  },
  item: {
    overflow: 'hidden',
  },
  link: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: 20,
    gap: Spacing.three,
  },
  text: {
    paddingHorizontal: 22,
    gap: Spacing.one,
  },
  art: {
    paddingHorizontal: Spacing.three,
    alignSelf: 'stretch',
  },
});
