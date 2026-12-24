import { StyleSheet, View } from 'react-native';

import { webClass } from '@/lib/web-class';

import { Photo, photoCredit, photos, type PhotoName } from './photo';
import { Section } from './section';
import { ThemedText } from './themed-text';

// As fotos de uma página de texto. Página sem foto não ganha a seção.
const strips: Partial<Record<string, PhotoName[]>> = {
  tradicoes: ['interusp', 'bichusp', 'kit'],
  interusp: ['interusp'],
  bichusp: ['bichusp'],
  'semana-de-recepcao': ['kit'],
  'bixos-e-bixetes': ['kit'],
  jornal: ['newspaper'],
  cursos: ['aerial'],
};

export function PhotoStrip({ slug }: { slug: string }) {
  const names = strips[slug];
  if (!names) return null;
  return (
    <Section tone="ice">
      <View style={[styles.strip, webClass('photos')]}>
        {names.map((name) => (
          <View key={name} style={[styles.photo, photos[name].ratio < 1.2 && styles.tall]}>
            <Photo name={name} />
          </View>
        ))}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {photoCredit}
      </ThemedText>
    </Section>
  );
}

const styles = StyleSheet.create({
  photo: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 280,
    maxWidth: 680,
  },
  tall: {
    maxWidth: 420,
  },
  strip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: 20,
  },
});
