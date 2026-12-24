import { Link, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, View } from 'react-native';

import { Fonts, PitchColors, Spacing } from '@/constants/theme';
import {
  createGame,
  flick,
  isMoving,
  maxPull,
  step,
  type Game,
  type Spot,
} from '@/lib/button-football';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Chip } from './chip';
import { ThemedText } from './themed-text';

// Futebol de botão em que cada botão é uma página do site. Tocar num botão abre a página; puxar
// para trás e soltar chuta. A física está em src/lib/button-football.ts. Fica na página 404 e em
// /guide/button-football.

// Um botão sendo puxado: onde ele está e quanto o dedo andou.
type Pull = { x: number; y: number; dx: number; dy: number };

type Player = { href: Href; label: string; spot: Spot };

const team: Player[] = [
  { href: '/', label: 'Início', spot: [0.12, 0.5] },
  { href: '/menu', label: 'Cardápio', spot: [0.27, 0.18] },
  { href: '/agenda', label: 'Agenda', spot: [0.3, 0.5] },
  { href: '/guide', label: 'Aluno', spot: [0.27, 0.82] },
  { href: '/guide/rooms', label: 'Salas', spot: [0.44, 0.3] },
  { href: '/guide/buses', label: 'Circulares', spot: [0.44, 0.7] },
  { href: '/guide/disciplines', label: 'Disciplinas', spot: [0.61, 0.17] },
  { href: '/guide/extension-groups', label: 'Grupos', spot: [0.57, 0.5] },
  { href: '/guide/demands', label: 'Demandas', spot: [0.61, 0.83] },
];
const formation = team.map((player) => player.spot);

export function ButtonFootball() {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  return (
    <View
      style={styles.root}
      onLayout={({ nativeEvent }) => {
        const width = Math.round(nativeEvent.layout.width);
        // A primeira medida pode vir zerada, antes de a página ter largura.
        if (width === 0) return;
        const height =
          width < 700 ? Math.round(width * 1.62) : Math.min(560, Math.round(width * 0.44));
        setSize((current) => (current?.width === width ? current : { width, height }));
      }}>
      {/* A chave recomeça o jogo quando o campo muda de tamanho. */}
      {size && <Pitch key={size.width} {...size} />}
    </View>
  );
}

function Pitch({ width, height }: { width: number; height: number }) {
  const game = useRef<Game>(null);
  game.current ??= createGame(width, height, formation);
  // Posições fora do estado do React: mudam a cada quadro.
  const [moving] = useState(() => {
    const start = createGame(width, height, formation);
    return {
      discs: start.discs.map((disc) => new Animated.ValueXY(disc)),
      ball: new Animated.ValueXY(start.ball),
      keeper: new Animated.ValueXY(start.keeper),
      radius: start.discs[0].r,
      ballRadius: start.ball.r,
      keeperSize: { width: start.keeper.width, height: start.keeper.height },
    };
  });
  const frame = useRef(0);
  const pitch = useRef<ComponentRef<typeof View>>(null);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [scorer, setScorer] = useState<'us' | 'them' | null>(null);
  const [aim, setAim] = useState<Pull | null>(null);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  // Na web, puxar um link com o mouse começa o arrastar-e-soltar do navegador, que cancela o chute.
  useEffect(() => {
    if (process.env.EXPO_OS !== 'web') return;
    const element = pitch.current as unknown as HTMLElement;
    for (const link of element.querySelectorAll('a')) link.draggable = false;
  }, []);
  useEffect(() => {
    if (!scorer) return;
    const timer = setTimeout(() => setScorer(null), 2200);
    return () => clearTimeout(timer);
  }, [scorer]);

  function draw() {
    const current = game.current!;
    current.discs.forEach((disc, index) => moving.discs[index].setValue({ x: disc.x, y: disc.y }));
    moving.ball.setValue({ x: current.ball.x, y: current.ball.y });
    moving.keeper.setValue({ x: current.keeper.x, y: current.keeper.y });
  }

  // Só anda enquanto algo se mexe: parado, o campo não gasta bateria.
  function run() {
    cancelAnimationFrame(frame.current);
    let last = 0;
    const tick = (time: number) => {
      const current = game.current!;
      const goal = step(current, last ? (time - last) / 1000 : 0.016);
      last = time;
      draw();
      if (goal) {
        setScore([...current.score]);
        setScorer(goal);
      }
      if (isMoving(current)) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function shoot(disc: number, dx: number, dy: number) {
    setAim(null);
    if (Math.hypot(dx, dy) < 12) return;
    flick(game.current!.discs[disc], dx, dy);
    run();
  }

  function reset() {
    cancelAnimationFrame(frame.current);
    game.current = { ...createGame(width, height, formation), score: game.current!.score };
    draw();
  }

  const field = useMemo(() => drawPitch(width, height), [width, height]);

  return (
    <>
      <View ref={pitch} style={[styles.pitch, { width, height }, webClass('pitch')]}>
        <Art svg={field} style={StyleSheet.absoluteFill} />
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            styles.keeper,
            moving.keeperSize,
            {
              marginLeft: -moving.keeperSize.width / 2,
              marginTop: -moving.keeperSize.height / 2,
              transform: moving.keeper.getTranslateTransform(),
            },
          ]}>
          <ThemedText type="smallBold" style={styles.keeperText}>
            P3
          </ThemedText>
        </Animated.View>
        {aim && <Aim {...aim} />}
        {team.map((player, index) => (
          <Disc
            key={player.label}
            player={player}
            number={index + 1}
            radius={moving.radius}
            position={moving.discs[index]}
            onAim={(dx, dy) => {
              const { x, y } = game.current!.discs[index];
              setAim({ x, y, dx, dy });
            }}
            onShoot={(dx, dy) => shoot(index, dx, dy)}
          />
        ))}
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            styles.ball,
            {
              width: moving.ballRadius * 2,
              height: moving.ballRadius * 2,
              borderRadius: moving.ballRadius,
              marginLeft: -moving.ballRadius,
              marginTop: -moving.ballRadius,
              transform: moving.ball.getTranslateTransform(),
            },
          ]}
        />
      </View>
      <View style={styles.bar}>
        <ThemedText type="heading" aria-live="polite" style={styles.score}>
          {scorer === 'us' ? 'Gol! ' : scorer === 'them' ? 'Gol contra. ' : ''}
          Politécnico {score[0]} x {score[1]} P3
        </ThemedText>
        <Chip role="button" onPress={reset}>
          Arrumar os botões
        </Chip>
      </View>
    </>
  );
}

function Disc({
  player,
  number,
  radius,
  position,
  onAim,
  onShoot,
}: {
  player: Player;
  number: number;
  radius: number;
  position: Animated.ValueXY;
  onAim: (dx: number, dy: number) => void;
  onShoot: (dx: number, dy: number) => void;
}) {
  const actions = useRef({ onAim, onShoot });
  useEffect(() => {
    actions.current = { onAim, onShoot };
  });
  // Um só por botão: ele guarda quanto o dedo andou, e a mira redesenha a tela no meio do gesto.
  // Só toma o gesto quando o dedo anda: um toque parado continua sendo o link.
  // As ações só são lidas durante o gesto, nunca ao desenhar.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_event, { dx, dy }) => Math.hypot(dx, dy) > 8,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_event, { dx, dy }) => actions.current.onAim(dx, dy),
      onPanResponderRelease: (_event, { dx, dy }) => actions.current.onShoot(dx, dy),
      onPanResponderTerminate: () => actions.current.onShoot(0, 0),
    }),
  );
  return (
    <Animated.View
      {...responder.panHandlers}
      style={[
        styles.disc,
        { marginLeft: -radius, marginTop: -radius, width: radius * 2 },
        { transform: position.getTranslateTransform() },
      ]}>
      <Link href={player.href} asChild>
        <Pressable aria-label={player.label} style={webClass('disc')}>
          <View style={styles.link}>
            <View
              style={[
                styles.button,
                { width: radius * 2, height: radius * 2, borderRadius: radius },
              ]}>
              <View
                style={[
                  styles.buttonCenter,
                  { width: radius * 1.24, height: radius * 1.24, borderRadius: radius },
                ]}>
                <ThemedText style={styles.number}>{number}</ThemedText>
              </View>
            </View>
            <ThemedText type="smallBold" numberOfLines={1} style={styles.label}>
              {/* O fundo tapa a linha do campo que passar por trás do nome. */}
              <ThemedText type="smallBold" style={styles.labelText}>
                {player.label}
              </ThemedText>
            </ThemedText>
          </View>
        </Pressable>
      </Link>
    </Animated.View>
  );
}

// Para onde e com que força o botão vai.
function Aim({ x, y, dx, dy }: Pull) {
  const size = Math.min(Math.hypot(dx, dy), maxPull) * 1.5;
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[
        styles.aim,
        {
          width: size * 2,
          left: x - size,
          top: y - 3,
          transform: [{ rotate: `${Math.atan2(-dy, -dx)}rad` }],
        },
      ]}>
      <View style={styles.aimLine} />
    </View>
  );
}

// As linhas do campo, em pé ou deitado.
function drawPitch(width: number, height: number) {
  const vertical = height > width;
  const across = vertical ? width : height;
  const along = vertical ? height : width;
  const goal = across * 0.34;
  const box = along * 0.14;
  const middle = across / 2;
  const rect = (a: number, b: number, w: number, h: number, fill = 'none') =>
    vertical
      ? `<rect x="${b}" y="${along - a - w}" width="${h}" height="${w}" fill="${fill}"/>`
      : `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="${fill}"/>`;
  const line = PitchColors.line;
  return `<svg viewBox="0 0 ${width} ${height}"><g fill="none" stroke="${line}" stroke-width="3">${rect(12, 12, along / 2 - 12, across - 24)}${rect(along / 2, 12, along / 2 - 12, across - 24)}<circle cx="${width / 2}" cy="${height / 2}" r="${across * 0.17}"/>${rect(12, middle - goal * 0.95, box, goal * 1.9)}${rect(along - box - 12, middle - goal * 0.95, box, goal * 1.9)}${rect(0, middle - goal / 2, 12, goal, line)}${rect(along - 12, middle - goal / 2, 12, goal, line)}</g></svg>`;
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: Spacing.three,
  },
  pitch: {
    backgroundColor: PitchColors.grass,
    overflow: 'hidden',
  },
  disc: {
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
  },
  link: {
    alignItems: 'center',
  },
  button: {
    backgroundColor: PitchColors.button,
    borderWidth: 2,
    borderColor: PitchColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  buttonCenter: {
    backgroundColor: PitchColors.buttonCenter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    lineHeight: 26,
    color: PitchColors.line,
  },
  label: {
    color: PitchColors.line,
    textAlign: 'center',
    width: 100,
    alignSelf: 'center',
    marginTop: 2,
  },
  labelText: {
    color: PitchColors.line,
    backgroundColor: PitchColors.grass,
  },
  keeper: {
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: PitchColors.keeper,
    borderWidth: 2,
    borderColor: PitchColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keeperText: {
    color: PitchColors.line,
    lineHeight: 17,
  },
  ball: {
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: PitchColors.line,
    borderWidth: 2,
    borderColor: PitchColors.ink,
  },
  aim: {
    position: 'absolute',
    height: 6,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  aimLine: {
    width: '50%',
    height: 6,
    backgroundColor: PitchColors.button,
  },
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  score: {
    fontVariant: ['tabular-nums'],
  },
});
