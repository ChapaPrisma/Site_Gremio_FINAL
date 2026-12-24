import { Image } from 'expo-image';
import { Link, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { scenes, type SceneName } from '@/art/scenes';
import { Spacing } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { photos, type PhotoName } from './photo';
import { SceneArt } from './scene';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

export type SceneLink = {
  href: Href;
  scene: SceneName;
  title: string;
  text: string;
  // Uma foto no lugar da cena, que continua dando a cor.
  photo?: PhotoName;
};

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
              {item.photo ? (
                <View style={[styles.photo, webClass('scene-link-photo')]}>
                  <Image
                    source={photos[item.photo].source}
                    alt=""
                    contentPosition="top"
                    style={styles.image}
                  />
                </View>
              ) : (
                <SceneArt name={item.scene} />
              )}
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
  photo: {
    width: '64%',
    maxWidth: 260,
    alignSelf: 'center',
    marginBottom: -14,
  },
  image: {
    width: '100%',
    aspectRatio: 1.25,
  },
  art: {
    width: '100%',
    paddingHorizontal: Spacing.three,
    alignSelf: 'stretch',
  },
});
