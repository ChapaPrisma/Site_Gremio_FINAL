import { shapes, type TileShape } from './tiles';

// O azulejo de cada turma. Cada parte diz uma coisa: o miolo é a engenharia, as cores são as do centro
// acadêmico dela, os cantos são o final do ano e os lados, a década. As cores saem dos logos dos
// centros acadêmicos, com o tom ajustado para funcionar no desenho; os logos mesmos não aparecem aqui.

type Palette = [background: string, main: string, accent: string];
type Emblem = (background: string, main: string, accent: string) => string;

const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc = (x: number, y: number, r: number, color: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const box = (x: number, y: number, width: number, height: number, color: string) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`;
const around = (count: number, draw: (angle: number) => string) =>
  Array.from({ length: count }, (_, index) => draw((index * 360) / count)).join('');
const turned = (angle: number, content: string) => `<g transform="rotate(${angle})">${content}</g>`;
// As classes são as mesmas das cenas: src/motion.css mexe a peça quando alguém passa por ela.
const moving = (name: string, content: string, index = 0) =>
  `<g class="${name}" style="--i:${index}">${content}</g>`;

// Na ordem de "courses" (src/lib/class-tiles.ts). Cada emblema cabe num círculo de raio 88 em volta de
// (0, 0).
const designs: { palette: Palette; emblem: Emblem }[] = [
  {
    // Civil, CEC: preto e amarelo. Uma ponte em arco.
    palette: ['#1b1912', '#ffd21f', '#fff6d6'],
    emblem: (_, main, accent) =>
      line('M-62 14A62 62 0 0 1 62 14', main, 12) +
      line('M-36-30V10M-12-44V10M12-44V10M36-30V10', main, 5) +
      box(-82, 8, 164, 13, main) +
      moving(
        'float',
        line('M-64 42Q-53 32-43 42T-21 42T0 42T21 42T43 42T64 42', accent, 7) +
          line('M-43 62Q-32 52-21 62T0 62T21 62T43 62', accent, 7),
      ),
  },
  {
    // Ambiental, CAEA: roxo e branco. A folha com raios de sol.
    palette: ['#6d1a80', '#f6e6fa', '#d08be0'],
    emblem: (background, main, accent) =>
      around(12, (angle) => turned(angle, line('M0-84V-72', accent, 7))) +
      moving(
        'sway',
        fill('M0 60C-50 40-50-20 0-62C50-20 50 40 0 60Z', main) +
          line('M0 66V-34M0 34L-24 14M0 34L24 14M0 8L-20-10M0 8L20-10', background, 6),
      ),
  },
  {
    // Elétrica, CEE: índigo. O raio e a faísca em volta.
    palette: ['#251f52', '#8fa2ff', '#ffffff'],
    emblem: (_, main, accent) =>
      moving(
        'blink',
        line('M-76-20A79 79 0 0 1-20-76M76 20A79 79 0 0 1 20 76', main, 8) +
          line('M-56-14A58 58 0 0 1-14-56M56 14A58 58 0 0 1 14 56', main, 6),
      ) + fill('M16-74L-42 10H-8L-18 74L44-16H8Z', accent),
  },
  {
    // Computação, CEE: o mesmo índigo, com o azul do logo no fundo. O chip.
    palette: ['#4356bd', '#ffffff', '#1f1a45'],
    emblem: (_, main, accent) =>
      around(4, (angle) => turned(angle, line('M-26-44V-72M0-44V-72M26-44V-72', main, 9))) +
      box(-48, -48, 96, 96, main) +
      box(-33, -33, 18, 18, accent) +
      box(-9, -9, 18, 18, accent) +
      box(15, 15, 18, 18, accent) +
      moving('blink', box(15, -33, 18, 18, accent) + box(-33, 15, 18, 18, accent)),
  },
  {
    // Mecânica, CAM: vermelho e branco. A engrenagem.
    palette: ['#970f14', '#fff4f0', '#f08a7d'],
    emblem: (background, main, accent) =>
      moving(
        'spin',
        around(8, (angle) => turned(angle, fill('M-14-46L-10-80H10L14-46Z', main))) +
          disc(0, 0, 57, main) +
          disc(0, 0, 40, background) +
          around(4, (angle) => turned(angle, line('M0-14V-42', main, 10))) +
          disc(0, 0, 20, accent),
      ),
  },
  {
    // Mecatrônica, CAM: as mesmas cores, invertidas. O braço de robô.
    palette: ['#fff1ec', '#a81319', '#4a0709'],
    emblem: (background, main, accent) =>
      box(-46, 52, 78, 16, accent) +
      line('M-8 50L-38-2', main, 19) +
      moving(
        'reach',
        line('M-38-2L24-42', main, 16) +
          line('M24-42L48-54L62-40M24-42L36-20L54-22', accent, 9) +
          disc(24, -42, 9, background) +
          disc(-38, -2, 14, accent),
      ) +
      disc(-38, -2, 5, background) +
      disc(-8, 50, 13, accent),
  },
  {
    // Naval, CEN: preto e branco. A âncora.
    palette: ['#14171c', '#f5f3ec', '#8fa3b0'],
    emblem: (_, main, accent) =>
      line('M-80 26Q-68 16-56 26M56 26Q68 16 80 26M-70-6Q-60-15-50-6M50-6Q60-15 70-6', accent, 7) +
      moving(
        'swing',
        `<circle cy="-60" r="12" fill="none" stroke="${main}" stroke-width="9"/>` +
          line('M0-46V62M-26-28H26', main, 12) +
          line('M-46 18A47 47 0 0 0 46 18', main, 12) +
          fill('M-62 30L-48 0L-30 26ZM62 30L48 0L30 26Z', main),
      ),
  },
  {
    // Produção, CAEP: branco, grafite e o verde do logo. A fábrica.
    palette: ['#fbfaf5', '#35312f', '#5fae55'],
    emblem: (_, main, accent) =>
      moving('steam', disc(49, -66, 10, accent)) +
      moving('steam', disc(32, -74, 6, accent), 1) +
      box(38, -50, 20, 104, main) +
      fill('M-68 54V-6L-34-32V-6L0-32V-6L34-32V54Z', main) +
      [-54, -23, 8].map((x) => box(x, 8, 17, 17, accent)).join('') +
      box(-76, 50, 152, 9, main),
  },
  {
    // Química, AEQ: azul-marinho e azul-claro. O erlenmeyer.
    palette: ['#1f3063', '#cfe0ff', '#6f9bff'],
    emblem: (background, main, accent) =>
      fill('M-14-60H14V-20L52 46Q58 64 40 64H-40Q-58 64-52 46L-14-20Z', main) +
      fill('M-27 14H27L44 44Q48 55 38 55H-38Q-48 55-44 44Z', accent) +
      box(-22, -70, 44, 12, main) +
      moving('bubble', disc(-12, 38, 7, background)) +
      moving('bubble', disc(12, 30, 5, background), 1) +
      moving('bubble', disc(24, 46, 4, background), 2),
  },
  {
    // Materiais, Metalúrgica e Nuclear, CMR: preto e laranja. O átomo.
    palette: ['#1a1410', '#ff8412', '#ffe3c2'],
    emblem: (_, main, accent) =>
      moving(
        'spin',
        [0, 60, 120]
          .map(
            (angle) =>
              `<ellipse rx="76" ry="29" transform="rotate(${angle})" fill="none" stroke="${main}" stroke-width="8"/>`,
          )
          .join('') + [0, 60, 120].map((angle) => turned(angle, disc(-76, 0, 9, accent))).join(''),
      ) + disc(0, 0, 16, accent),
  },
  {
    // Minas e Petróleo, CMR: laranja com preto. A torre.
    palette: ['#ff8412', '#1a1410', '#fff0dd'],
    emblem: (_, main, accent) =>
      moving(
        'drip',
        fill('M-46-48C-34-32-34-20-46-20C-58-20-58-32-46-48Z', accent) +
          fill('M46-48C58-32 58-20 46-20C34-20 34-32 46-48Z', accent),
      ) +
      line('M-38 58L-9-58M38 58L9-58M-32 32H32M-23 0H23M-16-28H16', main, 9) +
      line('M-32 32L23 0M32 32L-23 0M-23 0L16-28M23 0L-16-28', main, 5) +
      box(-20, -72, 40, 14, main) +
      box(-60, 54, 120, 12, main),
  },
];

const digits: TileShape[] = [
  'rings',
  'leaf',
  'flower',
  'corners',
  'moons',
  'half',
  'checker',
  'waves',
  'quarter',
  'dot',
];

const medal = ({ palette: [background, main, accent], emblem }: (typeof designs)[number]) =>
  `<rect x="-100" y="-100" width="200" height="200" fill="${main}"/>${disc(0, 0, 96, background)}${emblem(background, main, accent)}`;

// Só o miolo, para escolher o curso.
export const courseEmblem = (course: number): string =>
  `<svg viewBox="-100 -100 200 200">${medal(designs[course])}</svg>`;

// A volta do painel, no sentido do relógio, a partir do canto de cima: é a ordem em que as peças
// assentam. O giro acompanha a volta, para os quatro lados combinarem.
const ring: [x: number, y: number, turn: number][] = [
  [0, 0, 0],
  [1, 0, 0],
  [2, 0, 1],
  [3, 0, 1],
  [3, 1, 1],
  [3, 2, 2],
  [3, 3, 2],
  [2, 3, 2],
  [1, 3, 3],
  [0, 3, 3],
  [0, 2, 3],
  [0, 1, 0],
];

// Um curso e um ano dão sempre o mesmo desenho, e nenhum outro par dá igual: o século troca as cores
// da moldura, a década e o final do ano dão as formas. O fundo inteiro na cor principal esconde a linha
// fina que o navegador deixaria entre duas peças.
export function classTile(course: number, year: number): string {
  const design = designs[course];
  const [background, main, accent] = design.palette;
  const corner = digits[year % 10];
  const side = digits[Math.floor(year / 10) % 10];
  const century = Math.floor(year / 100) % 2;
  const pieces = ring.map(([x, y, turn], index) => {
    const isCorner = index % 3 === 0;
    const [ground, front] = isCorner === (century === 0) ? [background, main] : [main, background];
    return `<g transform="translate(${x * 100} ${y * 100}) rotate(${turn * 90} 50 50)"><g><rect width="100" height="100" fill="${ground}"/>${shapes[isCorner ? corner : side](front, accent, ground)}</g></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${main}"/>${pieces.join('')}<g transform="translate(200 200)"><g>${medal(design)}</g></g></svg>`;
}
