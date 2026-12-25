import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Fonts, Spacing, type Tone } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { playBracket, roundName, seed, shuffle } from '@/lib/knockout';
import { focusView } from '@/lib/scroll-to-view';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Button } from './button';
import { Chip, ChipGroup } from './chip';
import { KnockoutBracket } from './knockout-bracket';
import { Logo } from './logo';
import { Section } from './section';
import { ThemedText } from './themed-text';

export type Contender = {
  key: string;
  name: string;
  detail?: string;
  // Desenho de src/art/.
  art: string;
  // Logo, no lugar do desenho.
  logo?: number;
  // Em que parte da lista a opção aparece, quando a pessoa escolhe quem entra.
  area?: string;
};

type Game<T> = { slots: (T | null)[]; picks: T[]; stopped: boolean };

// Mata-mata: a pessoa escolhe entre duas opções por vez, até sobrar uma. Serve para quem não sabe o
// que quer: o prato da semana (Cardápio), um grupo de extensão. O chaveamento fica à vista, e dá para
// parar em qualquer jogo e ficar com quem ainda não perdeu. Começa fechado, com um botão. Nada é
// guardado nem enviado. Com menos de quatro opções não há disputa, e a seção não aparece.
export function Knockout<T extends Contender>({
  title,
  description,
  tone,
  contenders,
  square = false,
  drawn,
  remainingHint,
  renderDetails,
}: {
  title: string;
  description: string;
  tone?: Tone;
  contenders: T[];
  // Desenho quadrado (logo, azulejo) em vez de deitado (comida).
  square?: boolean;
  // Quantas opções o site sorteia. Sem isso, entram todas, ou só as que a pessoa marcar.
  drawn?: number;
  // O conselho para quem para antes do fim, com mais de uma opção na mão.
  remainingHint: string;
  // O que mostrar de quem sobrou: onde o prato é servido, os links do grupo.
  renderDetails: (item: T) => ReactNode;
}) {
  const [game, setGame] = useState<Game<T> | null>(null);
  // Quem a pessoa marcou para entrar. null: todas as opções.
  const [chosen, setChosen] = useState<string[] | null>(null);
  const bracket = game && playBracket(game.slots, game.picks);
  const over = bracket !== null && (game?.stopped || !bracket.next);
  const result = useRef<ComponentRef<typeof View>>(null);
  // Os botões do jogo somem: o foco vai para o resultado.
  useEffect(() => {
    if (over && result.current) focusView(result.current);
  }, [over]);
  if (contenders.length < 4) return null;

  const entering = chosen
    ? contenders.filter((contender) => chosen.includes(contender.key))
    : contenders;
  const start = () =>
    setGame({ slots: seed(shuffle(entering).slice(0, drawn)), picks: [], stopped: false });

  const pictureOf = (contender: T) =>
    contender.logo ? (
      <Logo source={contender.logo} />
    ) : (
      <Art svg={contender.art} style={styles.fill} />
    );
  const aspectRatio = square ? 1 : foodRatio;

  const slots = bracket?.next && bracket.rounds[bracket.next.round];
  const pair = slots ? slots.slice(bracket.next!.game * 2, bracket.next!.game * 2 + 2) : [];

  return (
    <Section tone={tone} title={title}>
      <ThemedText type="lead" style={styles.description}>
        {description}
      </ThemedText>

      {!game && (
        <>
          {!drawn && <Entrants contenders={contenders} chosen={chosen} onChange={setChosen} />}
          <Button onPress={start} disabled={entering.length < 2}>
            {drawn ? 'Começar' : `Começar com ${entering.length}`}
          </Button>
        </>
      )}

      {game && bracket && !over && (
        <>
          <ThemedText type="heading" aria-live="polite">
            {progress(bracket.rounds[bracket.next!.round], bracket.next!.game)}
          </ThemedText>
          <View role="group" aria-label="Escolha uma das duas" style={styles.pair}>
            {(pair as T[]).map((contender, side) => (
              <Card
                key={side}
                contender={contender}
                picture={
                  <View style={[square ? styles.tile : styles.food, { aspectRatio }]}>
                    {pictureOf(contender)}
                  </View>
                }
                onPress={() => setGame({ ...game, picks: [...game.picks, contender] })}
              />
            ))}
          </View>
          <ChipGroup>
            {game.picks.length > 0 && (
              <Chip
                role="button"
                onPress={() => setGame({ ...game, picks: game.picks.slice(0, -1) })}>
                Voltar uma escolha
              </Chip>
            )}
            <Chip role="button" onPress={() => setGame({ ...game, stopped: true })}>
              Parar por aqui
            </Chip>
          </ChipGroup>
        </>
      )}

      {game && bracket && over && (
        <View ref={result} tabIndex={-1} style={[styles.result, webClass('focus-target')]}>
          {bracket.alive.length > 1 && (
            <View style={styles.remaining}>
              <ThemedText type="heading" role="heading" aria-level={3}>
                {`Resta escolher entre ${bracket.alive.length}`}
              </ThemedText>
              <ThemedText style={styles.description}>{remainingHint}</ThemedText>
            </View>
          )}
          <View role="list" style={styles.survivors}>
            {bracket.alive.map((item) => (
              <View key={item.key} role="listitem" style={styles.survivor}>
                <View
                  style={[
                    square ? styles.survivorTile : styles.survivorFood,
                    bracket.alive.length === 1 && (square ? styles.winnerTile : styles.winnerFood),
                    { aspectRatio },
                  ]}>
                  {pictureOf(item)}
                </View>
                <View style={styles.survivorText}>
                  <ThemedText
                    type={bracket.alive.length === 1 ? 'subtitle' : 'heading'}
                    role="heading"
                    aria-level={bracket.alive.length === 1 ? 3 : 4}>
                    {item.name}
                  </ThemedText>
                  {renderDetails(item)}
                </View>
              </View>
            ))}
          </View>
          <ChipGroup>
            {game.stopped && (
              <Chip role="button" onPress={() => setGame({ ...game, stopped: false })}>
                Continuar de onde parei
              </Chip>
            )}
            <Chip role="button" onPress={() => setGame(null)}>
              Começar de novo
            </Chip>
          </ChipGroup>
        </View>
      )}

      {bracket && (
        <KnockoutBracket bracket={bracket} picture={pictureOf} aspectRatio={aspectRatio} />
      )}
    </Section>
  );
}

// "Semifinal, jogo 1 de 2". Quem passa direto não conta como jogo.
function progress(slots: unknown[], game: number) {
  if (slots.length === 2) return roundName(2);
  const isGame = (index: number) => slots[index * 2 + 1] !== null;
  const games = Array.from({ length: slots.length / 2 }, (_, index) => index).filter(isGame);
  return `${roundName(slots.length)}, jogo ${games.indexOf(game) + 1} de ${games.length}`;
}

// Todo mundo, ou só quem a pessoa marcar: um por um ou a área inteira.
function Entrants<T extends Contender>({
  contenders,
  chosen,
  onChange,
}: {
  contenders: T[];
  chosen: string[] | null;
  onChange: (keys: string[] | null) => void;
}) {
  const areas = [...new Set(contenders.map((contender) => contender.area))];
  function toggle(keys: string[]) {
    const current = chosen ?? [];
    const all = keys.every((key) => current.includes(key));
    const others = current.filter((key) => !keys.includes(key));
    onChange(all ? others : [...others, ...keys]);
  }
  return (
    <>
      <ChipGroup role="radiogroup" label="Quem entra">
        <Chip role="radio" selected={chosen === null} onPress={() => onChange(null)}>
          {`Todos os ${contenders.length}`}
        </Chip>
        <Chip role="radio" selected={chosen !== null} onPress={() => onChange(chosen ?? [])}>
          Só os que eu marcar
        </Chip>
      </ChipGroup>
      {chosen &&
        areas.map((area) => {
          const items = contenders.filter((contender) => contender.area === area);
          const keys = items.map((item) => item.key);
          return (
            <View key={area} style={styles.area}>
              {area && (
                <View style={styles.areaTitle}>
                  <ThemedText type="heading" role="heading" aria-level={3}>
                    {area}
                  </ThemedText>
                  <Chip role="button" label={`Marcar tudo: ${area}`} onPress={() => toggle(keys)}>
                    {keys.every((key) => chosen.includes(key)) ? 'Tirar todos' : 'Marcar todos'}
                  </Chip>
                </View>
              )}
              <ChipGroup>
                {items.map((item) => (
                  <Chip
                    key={item.key}
                    role="checkbox"
                    selected={chosen.includes(item.key)}
                    onPress={() => toggle([item.key])}>
                    {item.name}
                  </Chip>
                ))}
              </ChipGroup>
            </View>
          );
        })}
    </>
  );
}

function Card({
  contender,
  picture,
  onPress,
}: {
  contender: Contender;
  picture: ReactNode;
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
      {picture}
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

const foodRatio = 320 / 170;

const styles = StyleSheet.create({
  description: {
    maxWidth: 680,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  area: {
    gap: Spacing.two,
  },
  areaTitle: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Spacing.three,
    rowGap: Spacing.two,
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
  },
  food: {
    width: '100%',
    maxWidth: 260,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  result: {
    gap: Spacing.four,
  },
  remaining: {
    gap: Spacing.two,
  },
  survivors: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
    rowGap: Spacing.four,
  },
  survivor: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '45%',
    minWidth: 270,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  survivorTile: {
    width: 72,
  },
  survivorFood: {
    width: 130,
  },
  winnerTile: {
    width: 150,
  },
  winnerFood: {
    width: 264,
  },
  survivorText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 180,
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
});
