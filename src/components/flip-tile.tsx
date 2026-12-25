import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { webClass } from '@/lib/web-class';

// Um quadrado que vira quando o mouse passa por cima e mostra o verso (src/areas.css). No celular não
// há mouse: fica a frente, então é nela que vai o que importa.
export function FlipTile({
  front,
  back,
  style,
}: {
  front: ReactNode;
  back?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const turns = Platform.OS === 'web' && back !== undefined;
  return (
    <View style={[style, turns && webClass('flip-tile')]}>
      <View style={[StyleSheet.absoluteFill, turns && webClass('flip-front')]}>{front}</View>
      {turns && <View style={[StyleSheet.absoluteFill, webClass('flip-back')]}>{back}</View>}
    </View>
  );
}
