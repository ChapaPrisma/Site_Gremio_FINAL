import { StyleSheet, View } from 'react-native';

import { scene, scenes, type SceneName } from '@/art/scenes';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';

// Uma cena do campus, com a parede colorida dela. Decorativa: o texto ao lado já diz tudo.
export function Scene({ name }: { name: SceneName }) {
  return (
    <ToneContext value={scenes[name].wall}>
      <Wall name={name} />
    </ToneContext>
  );
}

function Wall({ name }: { name: SceneName }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.wall,
        { backgroundColor: theme.background },
        webClass(`tone-${scenes[name].wall}`, 'scene'),
      ]}>
      <SceneArt name={name} />
    </View>
  );
}

// Só o desenho, sem a parede: para a capa das páginas e o Prédio.
export function SceneArt({ name }: { name: SceneName }) {
  return <Art svg={scene(name)} style={{ width: '100%', aspectRatio: scenes[name].width / 200 }} />;
}

const styles = StyleSheet.create({
  wall: {
    width: '100%',
    maxWidth: 420,
    paddingTop: 22,
    paddingHorizontal: 14,
  },
});
