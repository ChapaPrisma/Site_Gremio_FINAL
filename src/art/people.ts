// Personagens e objetos do campus: contorno azul-escuro de espessura única e cor chapada.
// Todo desenho é texto SVG, mostrado por <Art> no site e nos apps.

export const ink = '#1c2560';
export const paint = {
  yellow: '#ffc72c',
  red: '#e4572e',
  blue: '#3f66dc',
  green: '#4c9d63',
  wood: '#b9743f',
  lightWood: '#d08c55',
  white: '#fff',
  gray: '#dfe5f1',
  glass: '#a9d8f0',
  metal: '#8b95b5',
};

const outline = `stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;

export const shape = (d: string, fill = 'none') => `<path d="${d}" fill="${fill}" ${outline}/>`;
export const box = (x: number, y: number, w: number, h: number, fill: string, radius = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" ${outline}/>`;
export const disc = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${outline}/>`;
// Põe um desenho em (x, y). Escala negativa espelha.
export const place = (x: number, y: number, content: string, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale} ${Math.abs(scale)})">${content}</g>`;
export const repeat = (count: number, draw: (index: number) => string) =>
  Array.from({ length: count }, (_, index) => draw(index)).join('');
// Braço, perna ou tubo: uma linha grossa com contorno.
export const tube = (d: string, color: string, width = 6) =>
  `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width + 4.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

type Hair = 'short' | 'long' | 'bun' | 'afro' | 'cap' | 'cook' | 'curly';

export type Look = {
  skin: string;
  hair: Hair;
  hairColor: string;
  shirt: string;
  pants: string;
};

// Cabelo: o que vai atrás e o que vai na frente da cabeça, com o centro dela em 0,0.
const hairs: Record<Hair, (color: string) => [behind: string, front: string]> = {
  short: (c) => ['', shape('M-10-1C-12-14-3-17 3-15 10-14 12-7 10-1 7-7 1-8-4-8-7-7-8-4-10-1Z', c)],
  long: (c) => [
    shape('M-11-4C-13-18 13-18 11-4L13 20C8 24-8 24-13 20Z', c),
    shape('M-10 0C-12-15 12-16 10 0 8-7 3-10-1-10-6-8-9-5-10 0Z', c),
  ],
  bun: (c) => [disc(2, -17, 6.5, c), shape('M-10 0C-12-16 12-16 10 0 6-8-6-8-10 0Z', c)],
  afro: (c) => [disc(0, -5, 17.5, c), shape('M-10-3C-9-11 9-11 10-3 6-7-6-7-10-3Z', c)],
  cap: (c) => ['', shape('M-10-3C-11-15 10-16 10-4L19-2 10-1Z', c)],
  cook: () => ['', shape('M-10-3C-13-19 13-19 10-3Z', paint.white)],
  curly: (c) => [
    repeat(7, (i) => disc(Math.cos(3.3 + i * 0.95) * 11, Math.sin(3.3 + i * 0.95) * 8 - 4, 6.4, c)),
    shape('M-10-2C-10-13 10-13 10-2 5-7-5-7-10-2Z', c),
  ],
};

function head(look: Look, x: number, y: number) {
  const [behind, front] = hairs[look.hair](look.hairColor);
  return place(
    x,
    y,
    `${behind}${shape('M-4 8v8h8V8', look.skin)}<ellipse rx="9.6" ry="11" fill="${look.skin}" ${outline}/>${front}<circle cx="1" cy="0" r="1.4" fill="${ink}"/><circle cx="6" cy="0" r="1.4" fill="${ink}"/><path d="M1 5q3 2.4 5 0" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>`,
  );
}

type Pose = 'idle' | 'tray' | 'point' | 'hip' | 'offer' | 'wave';

// Os dois braços de cada pose: o traço e onde fica a mão.
const poses: Record<Pose, [left: [string, number, number], right: [string, number, number]]> = {
  idle: [
    ['M-10-64L-14-40', -14, -37],
    ['M10-64L14-40', 14, -37],
  ],
  tray: [
    ['M-9-64L-4-48 14-46', 16, -46],
    ['M9-64L12-50 22-47', 24, -47],
  ],
  point: [
    ['M-10-64L-14-40', -14, -37],
    ['M10-64L22-72 31-88', 32, -91],
  ],
  hip: [
    ['M-10-64L-20-52-11-42', -11, -41],
    ['M10-64L14-40', 14, -37],
  ],
  offer: [
    ['M-9-64L2-52 15-58', 18, -59],
    ['M9-64L16-53 25-60', 27, -61],
  ],
  wave: [
    ['M-10-64L-14-40', -14, -37],
    ['M10-64L22-66 24-82', 24, -86],
  ],
};

export const cast = {
  ana: {
    skin: '#8d5636',
    hair: 'afro',
    hairColor: '#241a1a',
    shirt: paint.yellow,
    pants: '#2b3a8c',
  },
  bia: { skin: '#f3c7a2', hair: 'long', hairColor: '#6b3a1e', shirt: paint.red, pants: '#39406b' },
  caio: {
    skin: '#d99a6c',
    hair: 'short',
    hairColor: '#241a1a',
    shirt: paint.blue,
    pants: '#5b6480',
  },
  duda: {
    skin: '#6f4229',
    hair: 'curly',
    hairColor: '#241a1a',
    shirt: paint.white,
    pants: paint.blue,
  },
  eva: { skin: '#f1cda9', hair: 'bun', hairColor: '#c67a2b', shirt: paint.green, pants: '#39406b' },
  fabio: { skin: '#c98558', hair: 'cap', hairColor: paint.red, shirt: '#7f94e8', pants: '#39406b' },
} satisfies Record<string, Look>;

export type PersonOptions = Partial<Look> & {
  pose?: Pose;
  flip?: boolean;
  scale?: number;
  // O que a pessoa segura, já desenhado com os pés dela em 0,0.
  holding?: string;
};

// Pessoa em pé, com os pés em (x, y). Tem uns 104 de altura.
export function person(who: keyof typeof cast, x: number, y: number, options: PersonOptions = {}) {
  const { pose = 'idle', flip, scale = 1, holding = '', ...changes } = options;
  const look: Look = { ...cast[who], ...changes };
  const [left, rightArm] = poses[pose].map(
    ([d, handX, handY]) => tube(d, look.shirt) + disc(handX, handY, 3.6, look.skin),
  );
  // As classes só têm efeito na web (src/motion.css): a pessoa entra em cena e o braço acena.
  const right = `<g class="arm arm-${pose}">${rightArm}</g>`;
  const body =
    left +
    shape('M-11-40h22l-1 38h-9l-1-26-2 26h-9Z', look.pants) +
    shape('M-10-2h9v3h-9Z', paint.white) +
    shape('M1-2h9l3 3H1Z', paint.white) +
    shape('M-12-68q12-6 24 0l1 30h-26Z', look.shirt) +
    head(look, 1, -86) +
    holding +
    right;
  const order = Math.max(0, Math.round(x / 60));
  return place(x, y, `<g class="person" style="--i:${order}">${body}</g>`, flip ? -scale : scale);
}

// Carteira de sala de aula, com o assento em (x, y).
export const desk = (x: number, y: number) =>
  place(
    x,
    y,
    shape('M-14 6h30v5h-30Z', paint.wood) +
      shape('M-14 8L-20-30h7l4 36', paint.lightWood) +
      shape('M-10 11l-5 29M12 11l4 29') +
      shape('M14 6L22-12M12-13h28l-3 5H12Z', paint.wood),
  );

// Pessoa sentada de lado, com o assento em (x, y).
export function seated(who: keyof typeof cast, x: number, y: number) {
  const look: Look = cast[who];
  const body =
    shape('M-9-32q10-6 18 0l2 34h-20Z', look.shirt) +
    head(look, 2, -50) +
    tube('M-2 0L24 0 24 30', look.pants, 8) +
    shape('M19 33h10l5 5H19Z', paint.white) +
    tube('M2-26L10-12 24-14', look.shirt) +
    disc(27, -14, 3.6, look.skin);
  return place(x, y, `<g class="person" style="--i:${Math.round(x / 60)}">${body}</g>`);
}

const foods = ['#8a4629', paint.green, paint.red];
const tray = (index: number) =>
  shape('M12-48h30l-3 5H15Z', '#c8d0de') +
  shape('M17-49q5-7 10 0ZM29-49q4-5 8 0Z', foods[index % foods.length]);

const order = ['bia', 'ana', 'eva', 'caio', 'duda', 'fabio'] as const;

// Uma pessoa da fila sozinha, para a maquete do campus. Os pés ficam na base do desenho.
export const queuePerson = (index: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -116 82 120">${person(
    order[index % order.length],
    0,
    0,
    { pose: 'tray', holding: tray(index) },
  )}</svg>`;

// A fila do bandejão, de lado, cada um com a bandeja. O chão fica na base do desenho.
export function queue(count = 6): string {
  return `<svg viewBox="0 -12 ${count * 70 + 20} 124">${repeat(count, (i) =>
    person(order[i % order.length], 38 + i * 70, 110, {
      pose: 'tray',
      scale: 0.98 + (i % 3) * 0.05,
      holding: tray(i),
    }),
  )}</svg>`;
}

// Duas pessoas conversando, para o balão de fala das Demandas. Quem fala é a da esquerda.
export const talk = `<svg viewBox="0 0 200 116">${person('bia', 52, 114, { pose: 'wave' })}${person('fabio', 146, 114, { flip: true, pose: 'hip' })}</svg>`;

// Quem cozinha, de touca, sem nada para servir: o bandejão fechado.
export const cook = `<svg viewBox="0 0 90 116">${person('duda', 44, 115, { pose: 'hip', hair: 'cook', shirt: '#cdd4f7', pants: '#222e84' })}</svg>`;
