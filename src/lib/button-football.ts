// A física do futebol de botão: discos que deslizam, batem uns nos outros e nas bordas, uma bola e
// o goleiro do outro time. Não depende de tela, para ser testada sem navegador
// (e2e/button-football.spec.ts). Medidas em pixels do campo.

export type Body = { x: number; y: number; vx: number; vy: number; r: number; mass: number };

export type Game = {
  width: number;
  height: number;
  // Em pé (celular) ou deitado. O time do Grêmio ataca para cima ou para a direita.
  vertical: boolean;
  discs: Body[];
  ball: Body;
  // Lado do gol, em pixels, no meio da linha de fundo.
  goal: number;
  keeper: { x: number; y: number; width: number; height: number; phase: number };
  score: [us: number, them: number];
};

// Posição no campo: comprimento e largura, de 0 a 1.
export type Spot = readonly [along: number, across: number];

const friction = 700;
const ballFriction = 430;
const wallBounce = 0.72;
export const maxPull = 150;

const length = (game: Game) => (game.vertical ? game.height : game.width);
const breadth = (game: Game) => (game.vertical ? game.width : game.height);

function toPoint(game: Pick<Game, 'width' | 'height' | 'vertical'>, [along, across]: Spot) {
  return game.vertical
    ? { x: across * game.width, y: game.height * (1 - along) }
    : { x: along * game.width, y: across * game.height };
}

const ballSpot: Spot = [0.66, 0.5];

export function createGame(width: number, height: number, formation: readonly Spot[]): Game {
  const vertical = height > width;
  const field = { width, height, vertical };
  const across = vertical ? width : height;
  const r = Math.max(26, Math.min(40, across * 0.085));
  const still = { vx: 0, vy: 0 };
  const game: Game = {
    ...field,
    goal: across * 0.34,
    discs: formation.map((spot) => ({ ...toPoint(field, spot), ...still, r, mass: 3 })),
    ball: { ...toPoint(field, ballSpot), ...still, r: vertical ? 11 : 14, mass: 1 },
    keeper: {
      x: 0,
      y: 0,
      width: vertical ? across * 0.17 : 34,
      height: vertical ? 26 : across * 0.17,
      phase: 0,
    },
    score: [0, 0],
  };
  moveKeeper(game, 0);
  return game;
}

// O goleiro anda de um lado para o outro na frente do gol dele.
function moveKeeper(game: Game, dt: number) {
  const { keeper } = game;
  keeper.phase += dt * 1.4;
  const across = 0.5 + (Math.sin(keeper.phase) * game.goal * 0.3) / breadth(game);
  Object.assign(keeper, toPoint(game, [1 - 40 / length(game), across]));
}

// Puxar para trás e soltar: a força é a distância puxada, até maxPull.
export function flick(disc: Body, dx: number, dy: number) {
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return;
  const force = (Math.min(distance, maxPull) * 8.4) / distance;
  disc.vx = -dx * force;
  disc.vy = -dy * force;
}

export const isMoving = (game: Game) =>
  [...game.discs, game.ball].some((body) => body.vx !== 0 || body.vy !== 0);

// Avança o jogo. Devolve quem fez gol neste passo, se alguém fez.
export function step(game: Game, seconds: number): 'us' | 'them' | null {
  const parts = 4;
  const dt = Math.min(seconds, 0.033) / parts;
  for (let i = 0; i < parts; i++) {
    moveKeeper(game, dt);
    const scorer = advance(game, dt);
    if (scorer) {
      game.score[scorer === 'us' ? 0 : 1] += 1;
      Object.assign(game.ball, toPoint(game, ballSpot), { vx: 0, vy: 0 });
      return scorer;
    }
  }
  return null;
}

function advance(game: Game, dt: number): 'us' | 'them' | null {
  const bodies = [...game.discs, game.ball];
  for (const body of bodies) {
    const speed = Math.hypot(body.vx, body.vy);
    if (speed > 0) {
      const slower = Math.max(0, speed - (body === game.ball ? ballFriction : friction) * dt);
      body.vx *= slower / speed;
      body.vy *= slower / speed;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
    }
    if (body === game.ball) {
      const along = game.vertical ? game.height - body.y : body.x;
      const across = game.vertical ? body.x : body.y;
      const atGoal = Math.abs(across - breadth(game) / 2) < game.goal / 2 - body.r * 0.4;
      if (atGoal && along > length(game) - body.r) return 'us';
      if (atGoal && along < body.r) return 'them';
    }
    bounceOnWalls(body, game);
    bounceOnKeeper(body, game);
  }
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j]);
  }
  return null;
}

function bounceOnWalls(body: Body, game: Game) {
  if (body.x < body.r) {
    body.x = body.r;
    body.vx = Math.abs(body.vx) * wallBounce;
  } else if (body.x > game.width - body.r) {
    body.x = game.width - body.r;
    body.vx = -Math.abs(body.vx) * wallBounce;
  }
  if (body.y < body.r) {
    body.y = body.r;
    body.vy = Math.abs(body.vy) * wallBounce;
  } else if (body.y > game.height - body.r) {
    body.y = game.height - body.r;
    body.vy = -Math.abs(body.vy) * wallBounce;
  }
}

function bounceOnKeeper(body: Body, { keeper }: Game) {
  const nearX = clamp(body.x, keeper.x - keeper.width / 2, keeper.x + keeper.width / 2);
  const nearY = clamp(body.y, keeper.y - keeper.height / 2, keeper.y + keeper.height / 2);
  const dx = body.x - nearX;
  const dy = body.y - nearY;
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance >= body.r) return;
  const nx = dx / distance;
  const ny = dy / distance;
  body.x = nearX + nx * body.r;
  body.y = nearY + ny * body.r;
  const speed = body.vx * nx + body.vy * ny;
  if (speed < 0) {
    body.vx -= 1.7 * speed * nx;
    body.vy -= 1.7 * speed * ny;
  }
}

function collide(a: Body, b: Body) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 0.01;
  const overlap = a.r + b.r - distance;
  if (overlap <= 0) return;
  const nx = dx / distance;
  const ny = dy / distance;
  const total = a.mass + b.mass;
  a.x -= (nx * overlap * b.mass) / total;
  a.y -= (ny * overlap * b.mass) / total;
  b.x += (nx * overlap * a.mass) / total;
  b.y += (ny * overlap * a.mass) / total;
  const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (approach >= 0) return;
  const impulse = (-1.88 * approach) / (1 / a.mass + 1 / b.mass);
  a.vx -= (impulse * nx) / a.mass;
  a.vy -= (impulse * ny) / a.mass;
  b.vx += (impulse * nx) / b.mass;
  b.vy += (impulse * ny) / b.mass;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
