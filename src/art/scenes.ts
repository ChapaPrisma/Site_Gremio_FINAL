import type { Tone } from '@/constants/theme';

import { box, disc, ink, paint, person, place, repeat, seated, shape, tube } from './people';
import { areaScenes, group } from './scenes-areas';
import { traditionScenes } from './scenes-traditions';

// Cenas do campus, uma por assunto do Guia. O chão fica em y = 200.
// Cada cena traz a cor da parede, que <Scene> usa de fundo.

const plant = (x: number, y: number, scale = 1) =>
  place(
    x,
    y,
    shape(
      'M0-22C-22-30-24-52-18-60-4-52 2-40 0-22ZM0-22C-2-44 6-64 16-68 24-54 16-34 0-22ZM0-22C10-40 26-42 34-38 30-24 14-18 0-22Z',
      paint.green,
    ) + shape('M-13-24h26l-4 24h-18Z', paint.red),
    scale,
  );

const desk = (x: number, y: number) =>
  place(
    x,
    y,
    shape('M-14 6h30v5h-30Z', paint.wood) +
      shape('M-14 8L-20-30h7l4 36', paint.lightWood) +
      shape('M-10 11l-5 29M12 11l4 29') +
      shape('M14 6L22-12M12-13h28l-3 5H12Z', paint.wood),
  );

const line = (d: string, color: string, width: number) =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`;

// Uma peça que só aparece quando a cena se mexe (src/motion.css). Parada, e nos apps, fica escondida.
const unseen = (name: string, content: string) => `<g class="${name}" opacity="0">${content}</g>`;

function agenda() {
  const days = repeat(35, (i) => {
    const day = i - 4;
    if (day < 1 || day > 31) return '';
    const marked = day >= 11 && day <= 18;
    return `<rect x="${124 + (i % 7) * 13}" y="${68 + Math.floor(i / 7) * 13}" width="8" height="8" fill="${marked ? paint.red : '#b9c3e6'}"/>`;
  });
  const calendar =
    box(114, 22, 104, 114, paint.white) +
    box(114, 22, 104, 28, paint.red) +
    repeat(6, (i) => shape(`M${126 + i * 16} 16v11`)) +
    days;
  return (
    place(34, 28, calendar) +
    unseen(
      'tear',
      box(149, 79, 102, 84, paint.white) + line('M162 98h76M162 114h76M162 130h50', '#b9c3e6', 6),
    ) +
    box(262, 176, 34, 24, paint.wood) +
    person('eva', 279, 176, { flip: true, pose: 'point' }) +
    plant(42, 200, 0.95) +
    box(66, 150, 34, 50, paint.lightWood) +
    shape('M66 167h34M66 183h34') +
    box(73, 140, 20, 10, paint.blue)
  );
}

function classroom() {
  const seats: [number, 'bia' | 'ana' | 'caio' | null][] = [
    [70, 'bia'],
    [160, 'ana'],
    [250, null],
    [340, 'caio'],
  ];
  return (
    box(96, 26, 226, 86, paint.wood) +
    box(102, 32, 214, 74, '#2f7356') +
    line('M112 52h194M112 70h194M112 88h194', '#8fc3a6', 1.6) +
    repeat(5, (i) => line(`M${142 + i * 34} 40v64`, '#8fc3a6', 1.6)) +
    line('M147 60h23M181 60h23M215 78h23M249 78h23M147 96h23M283 60h20', paint.white, 7) +
    group('chalk', line('M181 96h23M249 60h23', paint.yellow, 7)) +
    box(180, 112, 60, 5, paint.white) +
    seats.map(([x, who]) => desk(x, 160) + (who ? seated(who, x - 1, 162) : '')).join('') +
    box(392, 40, 26, 160, paint.lightWood) +
    disc(398, 122, 2.4, paint.yellow)
  );
}

function library() {
  const covers = [paint.red, paint.blue, paint.yellow, paint.green, paint.white, '#7f94e8', ink];
  // Larguras e alturas sem sorteio: a estante é sempre a mesma.
  const shelf = (row: number) => {
    let books = '';
    let x = 30;
    for (let i = 0; x < 176; i++) {
      const width = 7 + ((i * 5 + row * 3) % 8);
      const height = 20 + ((i * 7 + row * 5) % 13);
      if ((i + row * 2) % 9) {
        books += box(
          x,
          61 + row * 44 - height,
          width,
          height,
          covers[(i * 3 + row) % covers.length],
        );
      }
      x += width + 1;
    }
    return box(27, 25 + row * 44, 162, 36, '#7c4722') + books;
  };
  const book = group(
    'lift',
    shape('M12-72l12 4 12-4v16l-12 4-12-4Z', paint.yellow) + shape('M24-68v16'),
  );
  return (
    box(20, 18, 176, 182, paint.wood) +
    repeat(4, shelf) +
    shape(
      'M176 200L206 30M192 200L222 30M180 178h16M184 152h17M189 126h17M194 100h16M198 74h17M203 48h16',
    ) +
    person('duda', 250, 200, { pose: 'offer', holding: book })
  );
}

function counter() {
  return (
    box(18, 58, 58, 62, paint.white) +
    shape('M28 74h38M28 86h38M28 98h24') +
    shape('M108 20h204') +
    repeat(8, (i) => shape(`M${114 + i * 24} 20h24l-12 24Z`, paint.yellow)) +
    person('fabio', 108, 200, {
      hair: 'curly',
      hairColor: '#241a1a',
      shirt: paint.yellow,
      pose: 'wave',
    }) +
    group(
      'speak',
      shape('M134 64h74v34h-46l-14 12 2-12h-16Z', paint.white) + shape('M146 76h50M146 86h34'),
    ) +
    person('bia', 252, 196, { flip: true, pose: 'offer' }) +
    box(190, 146, 122, 12, paint.wood) +
    box(198, 158, 106, 42, paint.lightWood) +
    box(204, 120, 34, 26, paint.gray, 3) +
    shape('M214 146h14') +
    box(280, 132, 18, 14, paint.red)
  );
}

function workshop() {
  const wheel = (x: number, y: number, r: number) =>
    disc(x, y, r, '#39406b') + disc(x, y, r * 0.52, paint.white) + disc(x, y, r * 0.16, ink);
  const rocket =
    box(60, 190, 64, 10, paint.metal) +
    group(
      'launch',
      unseen('flame', shape('M82 190q-6 22 10 46 16-24 10-46Z', paint.yellow)) +
        shape('M80 190l-14-6v-30l14-16ZM104 190l14-6v-30l-14-16Z', paint.red) +
        shape('M80 188V92Q82 66 92 52 102 66 104 92v96Z', paint.white) +
        shape('M80 92Q82 66 92 52 102 66 104 92Z', paint.red) +
        disc(92, 112, 6, paint.glass) +
        shape('M80 150h24M80 160h24'),
    );
  const buggy =
    tube(
      'M204 156L236 152 256 106 318 104 344 148 372 152M236 152L344 150M256 106L284 152 318 104M204 156L252 122',
      paint.yellow,
      5,
    ) +
    box(320, 122, 34, 28, paint.metal, 3) +
    shape('M262 150q-4-28 8-32l8 0q0 20 4 32Z', paint.red) +
    shape('M244 118l8 12') +
    wheel(212, 172, 26) +
    wheel(364, 170, 29);
  const drone = group(
    'float',
    shape('M300 40h40l8 10h-56ZM296 40l-22-6M344 40l22-6', paint.white) +
      shape('M258 33h32M350 33h32') +
      disc(320, 54, 4, paint.red),
  );
  const remote = shape('M20-66l16-16M33-86q-2 8 6 8', paint.gray);
  return (
    rocket +
    buggy +
    drone +
    person('ana', 428, 200, { flip: true, pose: 'offer', pants: '#5b6480', holding: remote }) +
    person('caio', 158, 200, { pose: 'point' })
  );
}

function leak() {
  return (
    box(6, 12, 218, 16, paint.gray) +
    box(2, 5, 9, 30, '#aeb8d6', 2) +
    box(219, 5, 9, 30, '#aeb8d6', 2) +
    box(96, 7, 32, 26, '#aeb8d6', 3) +
    repeat(
      4,
      (i) =>
        `<g class="drip" style="--i:${i}">${shape(`M112 ${42 + i * 32}q-5 9 0 11 5-2 0-11Z`, paint.blue)}</g>`,
    ) +
    shape('M96 170h34l-5 30h-24Z', paint.gray) +
    shape('M96 170q17-24 34 0') +
    shape('M34 200l12-46h8l12 46ZM30 200h40', paint.red) +
    shape('M42 174h16', paint.white) +
    person('caio', 182, 200, {
      flip: true,
      pose: 'offer',
      shirt: paint.red,
      holding: box(22, -74, 9, 15, '#39406b', 2),
    })
  );
}

function hallway() {
  return (
    box(24, 46, 80, 154, paint.lightWood) +
    box(32, 54, 64, 146, paint.white) +
    group('slide-left', box(32, 54, 32, 146, paint.glass) + shape('M58 122v20')) +
    group('slide-right', box(64, 54, 32, 146, paint.glass) + shape('M70 122v20')) +
    box(120, 34, 86, 62, '#222e84') +
    line('M130 48h42M130 60h54M130 72h34M130 84h48', paint.white, 4) +
    line('M190 48h8M190 60h8M190 72h8M190 84h8', paint.yellow, 4) +
    person('eva', 154, 200, {
      hair: 'long',
      hairColor: '#241a1a',
      skin: '#c98558',
      shirt: paint.blue,
      pose: 'point',
      scale: 0.95,
    }) +
    plant(206, 200, 0.8)
  );
}

function bus() {
  const wheel = (x: number) => disc(x, 176, 15, '#39406b') + disc(x, 176, 6, paint.white);
  return (
    shape('M24 191h300') +
    '<g class="drive">' +
    box(38, 104, 250, 70, paint.white, 9) +
    `<path d="M39 150h248v15H39Z" fill="${paint.blue}"/>` +
    box(38, 104, 250, 70, 'none', 9) +
    repeat(4, (i) => box(52 + i * 42, 115, 36, 27, paint.glass, 3)) +
    box(222, 115, 24, 58, paint.glass) +
    shape('M234 115v58') +
    box(252, 115, 35, 32, paint.glass, 3) +
    wheel(92) +
    wheel(200) +
    disc(281, 160, 4, paint.yellow) +
    '</g>' +
    shape('M330 200V70M318 70h24v26h-24Z', paint.red) +
    person('ana', 366, 200, { flip: true, pose: 'wave' })
  );
}

export const scenes = {
  agenda: { width: 300, wall: 'lilac', draw: agenda },
  classroom: { width: 430, wall: 'sky', draw: classroom },
  library: { width: 300, wall: 'peach', draw: library },
  counter: { width: 340, wall: 'lilac', draw: counter },
  workshop: { width: 480, wall: 'lilac', draw: workshop },
  leak: { width: 230, wall: 'mint', draw: leak },
  hallway: { width: 246, wall: 'sun', draw: hallway },
  bus: { width: 400, wall: 'mint', draw: bus },
  ...areaScenes,
  ...traditionScenes,
} satisfies Record<string, { width: number; wall: Tone; draw: () => string }>;

export type SceneName = keyof typeof scenes;

export const scene = (name: SceneName) =>
  `<svg viewBox="0 0 ${scenes[name].width} 200" preserveAspectRatio="xMidYMax meet">${scenes[name].draw()}</svg>`;
