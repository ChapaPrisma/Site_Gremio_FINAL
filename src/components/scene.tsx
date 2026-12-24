import { StyleSheet, View } from 'react-native';

import { scene, scenes, type SceneName } from '@/art/scenes';

import { Art } from './art';

// Uma cena do campus, com a parede colorida dela. Decorativa: o texto ao lado já diz tudo.
export function Scene({ name }: { name: SceneName }) {
  const { width, wall } = scenes[name];
  return (
    <View style={[styles.wall, { backgroundColor: wall }]}>
      <Art svg={scene(name)} style={{ width: '100%', aspectRatio: width / 200 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wall: {
    width: '100%',
    maxWidth: 420,
    paddingTop: 22,
    paddingHorizontal: 14,
  },
});
