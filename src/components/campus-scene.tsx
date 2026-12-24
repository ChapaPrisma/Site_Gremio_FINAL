import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { CampusSceneProps } from '@/lib/campus-scene/types';

import { CampusSceneMap } from './campus-scene-map';
import { SceneViews } from './scene-views';

// Campus em 3D no iOS e no Android: por enquanto, o mapa em 2D com os mesmos prédios, bandejões e
// linha. A maquete é da web (campus-scene.web.tsx), porque o three precisa de WebGL.
export function CampusScene(props: CampusSceneProps) {
  return (
    <View style={styles.root}>
      <CampusSceneMap {...props} height={400} />
      <SceneViews onFocusChange={props.onFocusChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.two,
  },
});
