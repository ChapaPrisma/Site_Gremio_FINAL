import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { markOf } from '@/art/track-marks';
import type { Track } from '@/lib/tracks';

import { Art } from './art';

// O logo de quem marca a data, num quadrado do tamanho de um azulejo. label: o nome da trilha para o
// leitor de tela, quando ele não está escrito ao lado.
export function TrackMark({
  track,
  label,
  style,
}: {
  track: Pick<Track, 'mark'>;
  label?: string;
  style: StyleProp<ViewStyle>;
}) {
  const mark = markOf(track);
  if ('svg' in mark) return <Art svg={mark.svg} label={label} style={style} />;
  return (
    <View style={style} role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>
      <Image source={mark.image} alt="" contentFit="cover" style={fill} />
    </View>
  );
}

const fill = { width: '100%', height: '100%' } as const;
