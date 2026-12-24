import { Link, type Href } from 'expo-router';
import { useState } from 'react';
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
// parceria. Cada azulejo mostra o nome do grupo e leva até ele na lista. É um atalho para o mouse e o
// toque: o teclado e o leitor de tela usam a lista, que tem os mesmos grupos.
export function PartnerWall({ href }: { href: Href }) {
  const theme = useTheme();
  const [name, setName] = useState<string | null>(null);
  const state = useCachedData(fetchExtensionGroups, readCachedExtensionGroups);
  const tiles =
    state.status === 'ready'
      ? groupByArea(state.data).flatMap(({ groups }, area) =>
          groups.map((group, index) => ({
            key: group.slug,
            name: group.name,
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

  const tileLink = (tile: (typeof tiles)[number]) => (
    <Link
      key={tile.key}
      href={{ pathname: '/guide/extension-groups', params: { group: tile.key } }}
      aria-hidden
      tabIndex={-1}
      onPointerEnter={() => setName(tile.name)}
      onPointerLeave={() => setName(null)}
      style={[styles.tile, webClass('partner-tile')]}>
      <Art svg={tile.svg} style={styles.art} />
    </Link>
  );

  return (
    <View style={styles.root}>
      <View style={[styles.wall, webClass('partner-wall')]}>
        {before.map(tileLink)}
        {tiles.length > 0 && (
          <Link
            href={href}
            onPointerEnter={() =>
              setName('O seu lugar: uma empresa, uma instituição, um grupo novo')
            }
            onPointerLeave={() => setName(null)}
            style={[styles.hole, { borderColor: theme.text }, webClass('partner-hole')]}>
            <ThemedText
              themeColor="heading"
              style={[styles.holeText, webClass('partner-hole-text')]}>
              O seu lugar
            </ThemedText>
          </Link>
        )}
        {after.map(tileLink)}
        {Array.from({ length: vacant }, (_, index) => (
          <View key={index} style={[styles.tile, styles.vacant, { borderColor: theme.text }]} />
        ))}
      </View>
      <ThemedText type="heading" aria-hidden numberOfLines={2} style={styles.name}>
        {name ?? 'De quem é cada azulejo? Escolha um.'}
      </ThemedText>
    </View>
  );
}

const columns = 8;

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  name: {
    minHeight: 52,
  },
  art: {
    width: '100%',
    height: '100%',
  },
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
