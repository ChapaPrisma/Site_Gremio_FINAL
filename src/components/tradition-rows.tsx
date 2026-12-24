import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { scenes, type SceneName } from '@/art/scenes';
import { MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import type { ContentPage } from '@/lib/pages';
import { pageHref } from '@/lib/tools';
import { webClass } from '@/lib/web-class';

import { Photo, photoCredit, type PhotoName } from './photo';
import { SceneArt } from './scene';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

// As tradições, uma por faixa: a foto grande (ou a cena, quando não há foto) de um lado e o nome do
// outro, trocando de lado a cada uma.

const pictures: Partial<Record<string, PhotoName>> = {
  bichusp: 'bichusp',
  interusp: 'interusp',
  'bixos-e-bixetes': 'kit',
};

export function TraditionRows({ items }: { items: { page: ContentPage; scene: SceneName }[] }) {
  return (
    <View role="list">
      {items.map(({ page, scene }, index) => {
        const photo = pictures[page.slug];
        return (
          <Toned
            key={page.slug}
            tone={scenes[scene].wall}
            role="listitem"
            classes={['tradition', index % 2 === 1 && 'tradition-odd']}>
            <Link
              href={pageHref(page.slug)}
              style={[styles.link, webClass('tradition-link', 'live')]}>
              <View style={[styles.picture, webClass('tradition-picture')]}>
                {photo ? <Photo name={photo} captioned={false} /> : <SceneArt name={scene} />}
              </View>
              <View style={[styles.text, webClass('tradition-text')]}>
                <ThemedText type="subtitle" style={webClass('tradition-title')}>
                  {page.title}
                </ThemedText>
                <ThemedText type="lead">{page.description}</ThemedText>
              </View>
            </Link>
          </Toned>
        );
      })}
      <View style={styles.credit}>
        <ThemedText type="small" themeColor="textSecondary">
          {photoCredit}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  link: {
    width: '100%',
    maxWidth: MaxContentWidth + PageMargin * 2,
    alignSelf: 'center',
    paddingHorizontal: PageMargin,
    paddingTop: Spacing.four,
    gap: Spacing.four,
  },
  picture: {
    width: '100%',
  },
  text: {
    gap: Spacing.three,
    paddingBottom: Spacing.five,
  },
  credit: {
    width: '100%',
    maxWidth: MaxContentWidth + PageMargin * 2,
    alignSelf: 'center',
    paddingHorizontal: PageMargin,
    paddingTop: Spacing.three,
  },
});
