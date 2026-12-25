import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { Bracket, Slot } from '@/lib/knockout';
import { webClass } from '@/lib/web-class';

// O chaveamento inteiro: metade de cada lado, a final no meio. Quem perde fica apagado e o jogo de
// agora tem um contorno. É só para ver como a disputa anda: o que está escrito e os botões ficam em
// knockout.tsx, então o leitor de tela pula o desenho.
export function KnockoutBracket<T>({
  bracket: { rounds, next },
  picture,
  aspectRatio,
}: {
  bracket: Bracket<T>;
  picture: (item: T) => ReactNode;
  // Largura dividida pela altura de cada desenho.
  aspectRatio: number;
}) {
  const theme = useTheme();
  const columns = rounds.slice(0, -1);
  // Vagas de cada lado na primeira fase. Quanto mais, mais baixa cada linha.
  const lines = rounds[0].length / 2;
  const line = lines > 16 ? 22 : lines > 8 ? 34 : lines > 4 ? 46 : 62;

  const slot = (item: Slot<T>, round: number, index: number) => {
    const winner = rounds[round + 1]?.[index >> 1];
    const lost = item != null && winner !== undefined && winner !== item;
    const now = next?.round === round && next.game === index >> 1;
    return (
      <View key={index} style={styles.line}>
        <View
          style={[
            styles.slot,
            { aspectRatio, borderColor: theme.border, maxWidth: line * (0.86 + round * 0.24) },
            item == null && styles.empty,
            item === null && styles.bye,
            now && [styles.now, { outlineColor: theme.heading }],
          ]}>
          {item != null && (
            <View style={[styles.picture, lost && styles.lost, round > 0 && webClass('slot-in')]}>
              {picture(item)}
            </View>
          )}
        </View>
      </View>
    );
  };

  const side = (right: boolean) =>
    columns.map((slots, round) => {
      const half = slots.length / 2;
      const mine = right ? slots.slice(half) : slots.slice(0, half);
      const offset = right ? half : 0;
      return (
        <View key={round} style={styles.column}>
          {mine.map((item, index) => slot(item, round, offset + index))}
          {/* As chaves "]" que juntam cada par, do lado que aponta para a final. */}
          {half > 1 &&
            Array.from({ length: half / 2 }, (_, game) => (
              <View
                key={`game-${game}`}
                style={[
                  styles.brace,
                  right ? styles.braceRight : styles.braceLeft,
                  {
                    borderColor: theme.border,
                    top: `${((game + 0.25) / (half / 2)) * 100}%`,
                    height: `${(0.5 / (half / 2)) * 100}%`,
                  },
                ]}
              />
            ))}
        </View>
      );
    });

  const champion = rounds.at(-1)![0];
  return (
    <View aria-hidden style={[styles.root, { height: Math.max(lines, 2) * line }]}>
      {side(false)}
      <View style={[styles.column, styles.center]}>
        <View
          style={[
            styles.slot,
            { aspectRatio, borderColor: theme.heading, maxWidth: line * 2.4 },
            styles.champion,
          ]}>
          {champion != null && (
            <View style={[styles.picture, webClass('slot-in')]}>{picture(champion)}</View>
          )}
        </View>
      </View>
      {side(true).reverse()}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  center: {
    flex: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  line: {
    flex: 1,
    minHeight: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  slot: {
    width: '100%',
    borderWidth: 0,
  },
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    opacity: 0.45,
  },
  bye: {
    opacity: 0,
  },
  now: {
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 1,
    opacity: 1,
  },
  champion: {
    borderWidth: 3,
  },
  picture: {
    width: '100%',
    height: '100%',
  },
  lost: {
    opacity: 0.22,
  },
  brace: {
    position: 'absolute',
    width: 4,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
  },
  braceLeft: {
    right: -2,
    borderRightWidth: 1.5,
  },
  braceRight: {
    left: -2,
    borderLeftWidth: 1.5,
  },
});
