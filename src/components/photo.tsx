import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';

export type PhotoInfo = {
  source: ImageSource | number;
  // Largura dividida pela altura.
  ratio: number;
  // O que a foto mostra.
  alt: string;
  caption: string;
};

// Fotos do site antigo, só as que não mostram rosto de ninguém que dê para reconhecer (docs/lgpd.md).
export const photos = {
  interusp: {
    source: require('@/assets/images/photos/interusp.webp'),
    ratio: 1000 / 666,
    alt: 'Atletas da Poli de costas, abraçados, diante da torcida num ginásio',
    caption: 'InterUSP',
  },
  bichusp: {
    source: require('@/assets/images/photos/bichusp.webp'),
    ratio: 657 / 360,
    alt: 'Dois troféus em forma de animal, um dourado e um prateado, sobre medalhas do BichUSP de 2016',
    caption: 'BichUSP',
  },
  kit: {
    source: require('@/assets/images/photos/kit-bixo.webp'),
    ratio: 900 / 471,
    alt: 'Faixa do kit bixo da Semana de Recepção',
    caption: 'Kit bixo, na Semana de Recepção',
  },
  aerial: {
    source: require('@/assets/images/photos/aerial.webp'),
    ratio: 640 / 480,
    alt: 'Os prédios da Escola Politécnica vistos do alto',
    caption: 'A Poli vista do alto',
  },
  newspaper: {
    source: require('@/assets/images/photos/newspaper-2012.webp'),
    // Só a parte de cima: embaixo está a marca da gestão da época.
    ratio: 520 / 505,
    alt: 'Capa de uma edição de 2012 do jornal O Politécnico, com o selo do Grêmio',
    caption: 'O Politécnico, 2012',
  },
} satisfies Record<string, PhotoInfo>;

export type PhotoName = keyof typeof photos;

export const photoCredit =
  'Fotos: Politécnicos [A CONFERIR: a autorização foi dada ao site antigo; confirmar que vale para este]';

// "captioned": falso quando o título ao lado já diz o que é.
export function Photo({ name, captioned = true }: { name: PhotoName; captioned?: boolean }) {
  const { source, ratio, alt, caption } = photos[name];
  return (
    <View role="figure" aria-label={caption} style={[styles.figure, webClass('photo')]}>
      <Image
        source={source}
        alt={alt}
        contentPosition="top"
        style={[styles.image, { aspectRatio: ratio }]}
      />
      {captioned && <ThemedText type="smallBold">{caption}</ThemedText>}
    </View>
  );
}

const styles = StyleSheet.create({
  figure: {
    width: '100%',
    gap: 6,
  },
  image: {
    width: '100%',
  },
});
