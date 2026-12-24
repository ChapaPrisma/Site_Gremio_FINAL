import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Fonts, Spacing, type Tone } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Button } from './button';
import { Chip } from './chip';
import { Section } from './section';
import { ThemedText } from './themed-text';

export type Contender = {
  key: string;
  name: string;
  detail?: string;
  // Desenho de src/art/.
  art: string;
};

// Mata-mata: o site sorteia 8, 4 ou 2 opções e a pessoa escolhe entre duas, até sobrar uma. Serve
// para quem não sabe o que quer: o prato da semana (Cardápio), um grupo de extensão. Começa
// fechado, com um botão. Nada é guardado nem enviado.
export function Knockout<T extends Contender>({
  title,
  description,
  tone,
  contenders,
  square = false,
  renderWinner,
}: {
  title: string;
  description: string;
  tone?: Tone;
  contenders: T[];
  // Desenho quadrado (azulejo) em vez de deitado (comida).
  square?: boolean;
  // O que mostrar do vencedor: onde ele é servido, os links do grupo.
  renderWinner: (winner: T) => ReactNode;
}) {
  // round: quem disputa a fase atual. winners: quem já passou por ela.
  const [game, setGame] = useState<{ round: T[]; winners: T[] } | null>(null);
  if (contenders.length < 2) return null;

  const start = () => setGame({ round: draw(contenders), winners: [] });

  function choose(winner: T) {
    if (!game) return;
    const winners = [...game.winners, winner];
    setGame(
      winners.length * 2 === game.round.length
        ? { round: winners, winners: [] }
        : { ...game, winners },
    );
  }

  const winner = game?.round.length === 1 ? game.round[0] : null;
  const pair = game ? game.round.slice(game.winners.length * 2, game.winners.length * 2 + 2) : [];

  return (
    <Section tone={tone} title={title} split aside={<ThemedText>{description}</ThemedText>}>
      {!game && (
        <View style={styles.start}>
          <Button onPress={start}>Começar</Button>
          {/* Uma amostra do que entra no sorteio. */}
          <View aria-hidden style={styles.sample}>
            {contenders.slice(0, 3).map((contender) => (
              <Art
                key={contender.key}
                svg={contender.art}
                style={square ? styles.sampleTile : styles.sampleFood}
              />
            ))}
          </View>
        </View>
      )}
      {game && !winner && (
        <>
          <ThemedText type="bold" aria-live="polite">
            {roundName(game.round.length)}
            {game.round.length > 2 &&
              `, jogo ${game.winners.length + 1} de ${game.round.length / 2}`}
          </ThemedText>
          <View role="group" aria-label="Escolha uma das duas" style={styles.pair}>
            {pair.map((contender, side) => (
              <Card
                key={side}
                contender={contender}
                square={square}
                onPress={() => choose(contender)}
              />
            ))}
          </View>
        </>
      )}
      {winner && (
        <View style={styles.winner} aria-live="polite">
          <Art svg={winner.art} style={square ? styles.winnerTile : styles.winnerFood} />
          <View style={styles.winnerText}>
            <ThemedText type="subtitle" role="heading" aria-level={3}>
              {winner.name}
            </ThemedText>
            {renderWinner(winner)}
            <Chip role="button" onPress={start}>
              Sortear outros
            </Chip>
          </View>
        </View>
      )}
    </Section>
  );
}

function Card({
  contender,
  square,
  onPress,
}: {
  contender: Contender;
  square: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor: theme.border },
        pressed && { backgroundColor: theme.backgroundSelected },
        webClass('chip'),
      ]}>
      <Art svg={contender.art} style={square ? styles.tile : styles.food} />
      <ThemedText style={styles.name} themeColor="heading">
        {contender.name}
      </ThemedText>
      {contender.detail && (
        <ThemedText type="small" themeColor="textSecondary">
          {contender.detail}
        </ThemedText>
      )}
    </Pressable>
  );
}

const roundName = (size: number) =>
  size === 8 ? 'Quartas de final' : size === 4 ? 'Semifinal' : 'Final';

function draw<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, shuffled.length >= 8 ? 8 : shuffled.length >= 4 ? 4 : 2);
}

const styles = StyleSheet.create({
  start: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Spacing.five,
    rowGap: Spacing.three,
  },
  sample: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: Spacing.three,
  },
  sampleTile: {
    width: 72,
    height: 72,
  },
  sampleFood: {
    flexShrink: 1,
    width: 150,
    aspectRatio: 320 / 170,
  },
  pair: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  card: {
    flex: 1,
    borderWidth: 2,
    padding: Spacing.three,
    gap: Spacing.two,
    justifyContent: 'flex-start',
  },
  tile: {
    width: '46%',
    maxWidth: 120,
    aspectRatio: 1,
  },
  food: {
    width: '100%',
    maxWidth: 260,
    aspectRatio: 320 / 170,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  winner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.four,
    alignItems: 'flex-start',
  },
  winnerTile: {
    width: 150,
    height: 150,
  },
  winnerFood: {
    width: 264,
    height: 140,
  },
  winnerText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
});
