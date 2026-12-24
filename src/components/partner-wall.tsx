import { StyleSheet, View } from 'react-native';

import { groupTile } from '@/art/tiles';
import { Fonts } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import {
  fetchExtensionGroups,
  groupByArea,
  readCachedExtensionGroups,
} from '@/lib/extension-groups';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ThemedText } from './themed-text';

// A parede dos grupos que já constroem com o Grêmio, com um lugar vazio no meio: o da próxima
// parceria. É desenho: os grupos estão, com nome e link, em Grupos de extensão.
export function PartnerWall() {
  const theme = useTheme();
  const state = useCachedData(fetchExtensionGroups, readCachedExtensionGroups);
  const tiles =
    state.status === 'ready'
      ? groupByArea(state.data).flatMap(({ groups }, area) =>
          groups.map((group, index) => ({
            key: group.slug,
            svg: groupTile(group.name, area, index),
          })),
        )
      : [];
  // O vazio fica perto do meio, à direita.
  const hole = 26;
  const before = tiles.slice(0, hole);
  const after = tiles.slice(hole);
  // A última fileira se completa com outros lugares vagos.
  const vacant = tiles.length > 0 ? (columns - ((tiles.length + 2) % columns)) % columns : 0;

  return (
    <View aria-hidden style={[styles.wall, webClass('partner-wall')]}>
      {before.map((tile) => (
        <Art key={tile.key} svg={tile.svg} style={[styles.tile, webClass('partner-tile')]} />
      ))}
      {tiles.length > 0 && (
        <View style={[styles.hole, { borderColor: theme.text }, webClass('partner-hole')]}>
          <ThemedText themeColor="heading" style={styles.holeText}>
            O seu lugar
          </ThemedText>
        </View>
      )}
      {after.map((tile) => (
        <Art key={tile.key} svg={tile.svg} style={[styles.tile, webClass('partner-tile')]} />
      ))}
      {Array.from({ length: vacant }, (_, index) => (
        <View key={index} style={[styles.tile, styles.vacant, { borderColor: theme.text }]} />
      ))}
    </View>
  );
}

const columns = 8;

const styles = StyleSheet.create({
  wall: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    width: '12.5%',
    aspectRatio: 1,
  },
  vacant: {
    borderWidth: 3,
    borderStyle: 'dashed',
    opacity: 0.35,
  },
  hole: {
    width: '25%',
    aspectRatio: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderStyle: 'dashed',
  },
  holeText: {
    fontFamily: Fonts.heading,
    fontSize: 19,
    lineHeight: 21,
    textAlign: 'center',
  },
});
