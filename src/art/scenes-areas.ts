import { box, disc, ink, paint, person, place, repeat, shape, tube } from './people';

// Cenas das áreas do site: comida, esporte, palco, festa, campus, parceria, loja, jornal. Mesma
// regra das outras (src/art/scenes.ts): o chão fica em y = 200 e a cena traz a cor da parede.
// As classes ("spin", "drop", "sway"...) ganham movimento na web, em src/motion.css.

export const group = (name: string, content: string, order = 0) =>
  `<g class="${name}" style="--i:${order}">${content}</g>`;
export const flat = (d: string, fill: string, opacity = 1) =>
  `<path d="${d}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
export const line = (d: string, color: string, width: number) =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

export const cloud = (x: number, y: number, scale = 1, order = 0) =>
  place(
    x,
    y,
    group(
      'drift',
      shape('M0 0C-14 0-14-18 0-18 2-34 26-34 30-20 46-24 52 0 36 0Z', paint.white),
      order,
    ),
    scale,
  );
export const tree = (x: number, scale = 1, color = paint.green) =>
  place(
    x,
    200,
    shape('M-5 0l2-46h6l2 46Z', paint.wood) +
      group(
        'sway',
        shape(
          'M-34-52C-44-76-26-92-14-88-10-108 20-106 20-88 38-88 42-62 28-52 18-40-24-40-34-52Z',
          color,
        ),
      ),
    scale,
  );
const bunting = (width: number, count: number) =>
  shape(`M0 14Q${width / 2} 34 ${width} 14`) +
  repeat(count, (i) => {
    const x = ((i + 0.5) * width) / count;
    const y = 14 + 20 * (1 - (2 * x) / width) * -(1 - (2 * x) / width) + 10 + 9;
    const color = [paint.yellow, paint.red, paint.white, paint.blue][i % 4];
    return group('sway', shape(`M${x - 11} ${y - 13}h22l-11 25Z`, color), i);
  });
export const confetti = (count: number, width: number) =>
  repeat(count, (i) => {
    const x = (i * 67 + 23) % width;
    const y = (i * 41) % 130;
    const color = [paint.yellow, paint.red, paint.blue, paint.green, paint.white][i % 5];
    return group(
      'confetti',
      `<rect x="${x}" y="${y}" width="8" height="5" fill="${color}" transform="rotate(${i * 37} ${x} ${y})"/>`,
      i % 9,
    );
  });

function buffet() {
  const dish = (x: number, food: string, order: number) =>
    shape(`M${x} 122h84l-8 16h-68Z`, '#c8d0de') +
    food +
    group(
      'steam',
      line(`M${x + 26} 96q-6-8 0-16t0-16M${x + 48} 96q-6-8 0-16t0-16`, paint.white, 4),
      order,
    );
  const rice = (x: number) => shape(`M${x} 122q32-30 64 0Z`, '#fffdf2');
  const steak = (x: number) =>
    shape(`M${x} 122q32-28 66 0Z`, '#8a4629') +
    line(`M${x + 16} 114q8-8 16 0M${x + 36} 112q8-6 14 0`, '#f6e3b4', 4);
  const greens = (x: number) =>
    shape(`M${x} 122q4-16 14-12 6-14 18-4 12-10 18 4 12-4 14 12Z`, paint.green);
  return (
    person('duda', 134, 172, { pose: 'offer', hair: 'cook', shirt: paint.white }) +
    person('caio', 286, 172, { pose: 'offer', hair: 'cook', shirt: paint.white, flip: true }) +
    dish(26, rice(36), 0) +
    dish(168, steak(178), 2) +
    dish(310, greens(320), 4) +
    box(8, 136, 404, 12, paint.white) +
    box(16, 148, 388, 52, '#8d9ac0') +
    shape('M113 148v52M210 148v52M307 148v52')
  );
}

function sports() {
  const drum =
    shape('M-24-44h48v30q-24 12-48 0Z', paint.blue) +
    `<ellipse cx="0" cy="-44" rx="24" ry="8" fill="${paint.white}" stroke="${ink}" stroke-width="2.4"/>` +
    line('M-24-30l12 22M0-28v24M24-30l-12 22', paint.yellow, 3);
  return (
    flat('M0 186h440v14H0Z', '#c9743b') +
    shape('M0 186h440') +
    shape('M34 186V34', 'none') +
    group(
      'sway',
      shape('M34 36h70l-14 18 14 18H34Z', paint.yellow) + shape('M34 48h58M34 60h58'),
      0,
    ) +
    person('duda', 132, 196, { pose: 'offer', shirt: '#222e84', pants: paint.white }) +
    place(158, 200, drum) +
    person('fabio', 236, 196, { pose: 'wave', shirt: paint.yellow, pants: '#222e84' }) +
    group(
      'ball',
      disc(264, 84, 13, '#e4722e') + shape('M251 84h26M264 71v26M255 75q9 9 0 18M273 75q-9 9 0 18'),
    ) +
    shape('M398 186V70h-22', 'none') +
    box(366, 28, 12, 62, paint.white) +
    line('M364 74h-40', paint.red, 6) +
    shape('M326 76l6 28h26l6-28M334 104l8-28 8 28 8-28', 'none')
  );
}

// Um lado da cortina do palco.
export const curtain = (x: number, flip: number) =>
  place(
    x,
    0,
    group(
      flip > 0 ? 'curtain-left' : 'curtain-right',
      shape('M0 0h96q-6 60-52 104-16 40-12 78H0Z', paint.red) +
        shape('M24 0q0 80-14 180M50 0q-2 64-30 124M74 0q-6 50-34 92', 'none'),
    ),
    flip,
  );
function stage() {
  const seat = (x: number, who: 'ana' | 'bia' | 'eva' | 'fabio' | 'duda', scale: number) =>
    person(who, x, 266, { scale });
  return (
    flat('M230 0L120 182h220Z', '#ffe9a6', 0.55) +
    flat('M0 170h460v30H0Z', '#7c4722') +
    shape('M0 170h460') +
    person('caio', 230, 170, { pose: 'point', shirt: '#222e84' }) +
    shape('M196 170l6-46h44l6 46Z', paint.lightWood) +
    disc(224, 146, 10, paint.white) +
    shape('M206 124l-8-14') +
    disc(197, 108, 4, ink) +
    curtain(0, 1) +
    curtain(460, -1) +
    seat(70, 'bia', 1) +
    seat(130, 'ana', 1.05) +
    seat(196, 'eva', 1) +
    seat(262, 'fabio', 1.04) +
    seat(328, 'duda', 1) +
    seat(390, 'bia', 1.04)
  );
}

function party() {
  return (
    bunting(460, 15) +
    confetti(26, 460) +
    person('ana', 70, 200, { pose: 'wave' }) +
    person('caio', 142, 200, { pose: 'wave', flip: true, shirt: paint.yellow }) +
    person('eva', 222, 200, {
      pose: 'hip',
      shirt: paint.white,
      holding:
        disc(-6, -52, 5, paint.blue) + disc(6, -46, 6, paint.yellow) + disc(-2, -36, 4, paint.red),
    }) +
    person('fabio', 300, 200, { pose: 'wave' }) +
    person('duda', 386, 200, { pose: 'wave', flip: true, shirt: paint.green })
  );
}

function campus() {
  const windows = (x: number, y: number, columns: number, rows: number) =>
    repeat(columns * rows, (i) =>
      box(x + (i % columns) * 22, y + Math.floor(i / columns) * 24, 14, 14, paint.glass),
    );
  return (
    cloud(50, 50, 1, 0) +
    cloud(330, 40, 0.8, 1) +
    box(26, 104, 146, 96, paint.white) +
    windows(38, 116, 6, 2) +
    box(82, 166, 32, 34, paint.wood) +
    box(20, 96, 158, 10, paint.yellow) +
    shape('M214 200V20l16-10 16 10v180Z', paint.gray) +
    shape('M230 200V74') +
    disc(230, 46, 13, paint.white) +
    group('clock', shape('M230 46V37')) +
    shape('M230 46l6 3') +
    box(286, 74, 118, 126, paint.white) +
    windows(298, 86, 5, 4) +
    box(280, 66, 130, 10, '#222e84') +
    tree(196, 0.72) +
    tree(436, 0.95) +
    tree(268, 0.6, '#64ab60')
  );
}

function gears() {
  const gear = (x: number, y: number, r: number, teeth: number, color: string, name: string) =>
    place(
      x,
      y,
      group(
        name,
        repeat(teeth, (i) => {
          const angle = (i * 360) / teeth;
          return `<rect x="-7" y="${-r - 10}" width="14" height="16" fill="${color}" stroke="${ink}" stroke-width="2.4" transform="rotate(${angle})"/>`;
        }) +
          disc(0, 0, r, color) +
          disc(0, 0, r * 0.4, paint.white),
      ),
    );
  return (
    gear(188, 122, 44, 12, paint.yellow, 'spin') +
    gear(270, 84, 30, 9, paint.red, 'spin-back') +
    person('eva', 88, 200, { pose: 'offer', shirt: '#222e84' }) +
    person('caio', 356, 200, { pose: 'offer', flip: true, shirt: paint.green })
  );
}

function jar() {
  const coin = (x: number, y: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="15" ry="7" fill="${paint.yellow}" stroke="${ink}" stroke-width="2.4"/>`;
  return (
    group('coin', disc(196, 26, 12, paint.yellow) + shape('M196 20v12')) +
    shape('M146 74h100v14q12 8 12 24v76q0 12-12 12H146q-12 0-12-12v-76q0-16 12-24Z', '#e9f6fd') +
    coin(168, 188) +
    coin(200, 190) +
    coin(228, 186) +
    coin(182, 174) +
    coin(214, 174) +
    coin(196, 160) +
    line('M150 116v48', paint.white, 7) +
    box(138, 64, 116, 14, paint.metal) +
    person('bia', 70, 200, { pose: 'point' }) +
    person('duda', 326, 200, { pose: 'hip', flip: true })
  );
}

function newsstand() {
  const paper = (x: number, y: number, order: number) =>
    group(
      'flutter',
      box(x, y, 54, 66, paint.white) +
        flat(`M${x + 1} ${y + 1}h52v14h-52Z`, '#222e84') +
        line(`M${x + 8} ${y + 24}h38M${x + 8} ${y + 32}h38M${x + 8} ${y + 56}h38`, '#b9c3e6', 3) +
        `<rect x="${x + 8}" y="${y + 38}" width="18" height="12" fill="${paint.yellow}"/>` +
        line(`M${x + 31} ${y + 40}h15M${x + 31} ${y + 48}h15`, '#b9c3e6', 3),
      order,
    );
  const open =
    shape('M-4-76L26-70 56-76v44l-30 6-30-6Z', paint.white) +
    shape('M26-70v44') +
    line('M4-64l14 3M4-54l14 3M4-44l14 3M34-61l14-3M34-51l14-3M34-41l14-3', '#8d9ac0', 2.6);
  return (
    shape('M16 30h190') +
    paper(24, 34, 0) +
    paper(86, 34, 1) +
    paper(148, 34, 2) +
    box(30, 168, 84, 32, paint.lightWood) +
    repeat(4, (i) => box(36, 160 - i * 8, 72, 8, i % 2 ? paint.gray : paint.white)) +
    person('ana', 176, 200, { pose: 'hip' }) +
    person('fabio', 262, 200, { pose: 'offer', holding: open })
  );
}

export const tee = (color: string, print = '') =>
  shape('M-20-60l-26 12 10 26 12-5V24h48v-51l12 5 10-26-26-12Q0-50-20-60Z', color) + print;

function shop() {
  const hanger = (x: number, color: string, print: string, order: number) =>
    place(
      x,
      96,
      group('swing', shape('M0-60V-72M-20-58L0-68 20-58', 'none') + tee(color, print), order),
    );
  return (
    shape('M14 24h340M24 24v176M344 24v176', 'none') +
    line('M14 24h340', paint.metal, 5) +
    hanger(76, '#222e84', disc(0, -14, 12, paint.white), 0) +
    hanger(152, paint.yellow, shape('M-12-22h24M-12-12h24', 'none'), 1) +
    hanger(228, paint.white, flat('M-12-26h24v24h-24Z', paint.red), 2) +
    hanger(302, paint.red, disc(0, -14, 11, paint.yellow), 3) +
    person('eva', 408, 200, { pose: 'offer', flip: true })
  );
}

function school() {
  return (
    cloud(300, 44, 0.8) +
    box(40, 86, 190, 114, '#fff3d6') +
    shape('M28 88L135 34 242 88Z', paint.red) +
    disc(135, 66, 11, paint.white) +
    shape('M135 60v6h5') +
    box(116, 146, 38, 54, paint.wood) +
    repeat(4, (i) => box([54, 88, 164, 198][i], 110, 22, 26, paint.glass)) +
    shape('M135 34V10') +
    group('sway', shape('M135 10h32l-7 8 7 8h-32Z', paint.yellow)) +
    tree(20, 0.6) +
    person('ana', 290, 200, { pose: 'wave' }) +
    person('bia', 350, 200, { scale: 0.82, pose: 'idle', shirt: '#7f94e8' }) +
    person('duda', 404, 200, { scale: 0.86, pose: 'wave', flip: true, shirt: paint.yellow })
  );
}

function stalls() {
  const stall = (x: number, color: string, content: string) =>
    box(x, 78, 118, 122, paint.white) +
    content +
    repeat(6, (i) =>
      shape(`M${x - 5 + i * 21.4} 50h21.4v24q-10.7 12-21.4 0Z`, i % 2 ? paint.white : color),
    ) +
    box(x, 160, 118, 40, color);
  return (
    stall(
      12,
      paint.red,
      shape('M46 140h34l-4 20H50Z', paint.white) +
        shape('M80 144q12 0 10 10h-12') +
        group('steam', line('M56 130q-5-7 0-14M68 130q-5-7 0-14', paint.metal, 4)),
    ) +
    stall(
      150,
      '#222e84',
      box(178, 122, 62, 38, paint.gray, 4) +
        box(186, 108, 46, 14, paint.metal) +
        group(
          'print',
          box(190, 134, 38, 26, paint.white) + line('M196 142h26M196 150h18', '#b9c3e6', 3),
        ),
    ) +
    stall(
      288,
      '#ee7f1d',
      shape('M312 100h62v34h-38l-14 14 2-14h-12Z', paint.yellow) +
        shape('M326 112h34M326 122h22', 'none'),
    ) +
    person('caio', 440, 200, { pose: 'wave', flip: true })
  );
}

function assembly() {
  return (
    box(20, 12, 62, 46, '#222e84') +
    disc(51, 35, 14, paint.white) +
    person('bia', 60, 176, { pose: 'wave' }) +
    person('duda', 136, 176, { pose: 'wave', shirt: paint.green }) +
    person('fabio', 212, 176, { pose: 'idle' }) +
    person('eva', 288, 176, { pose: 'wave', shirt: paint.yellow }) +
    person('caio', 364, 176, { pose: 'wave', flip: true }) +
    box(10, 138, 408, 14, paint.lightWood) +
    box(22, 152, 384, 48, paint.wood) +
    shape('M150 152v48M278 152v48') +
    box(96, 128, 26, 10, paint.white) +
    box(176, 128, 26, 10, paint.white) +
    box(248, 128, 26, 10, paint.white)
  );
}

function card() {
  return (
    group(
      'float',
      box(96, 34, 196, 122, paint.white, 10) +
        flat('M97 44q0-9 9-9h176q9 0 9 9v20H97Z', '#222e84') +
        box(112, 78, 52, 62, paint.glass) +
        disc(138, 102, 12, '#d99a6c') +
        shape('M120 140q4-22 18-22t18 22Z', paint.red) +
        shape('M126 100q0-14 12-14t12 14q-12-8-24 0Z', '#241a1a') +
        line('M180 84h92M180 98h70M180 112h84', '#b9c3e6', 6) +
        repeat(16, (i) => flat(`M${180 + i * 6} 124h${i % 3 ? 3 : 4}v18h-${i % 3 ? 3 : 4}Z`, ink)),
    ) +
    group('float', box(262, 128, 92, 56, paint.yellow, 7) + flat('M263 144h90v10h-90Z', ink), 2) +
    person('eva', 48, 200, { pose: 'point' }) +
    person('fabio', 392, 200, { pose: 'offer', flip: true })
  );
}

function builder() {
  return (
    box(150, 40, 150, 100, '#222e84', 4) +
    line('M166 62h44M166 78h70M166 94h32M182 110h60', paint.white, 5) +
    line('M220 62h30M246 78h26M208 94h44', paint.yellow, 5) +
    group('blink', flat('M250 104h9v14h-9Z', paint.yellow)) +
    shape('M212 140h26v26h-26Z', paint.metal) +
    box(120, 164, 220, 10, paint.lightWood) +
    shape('M136 174v26M324 174v26') +
    person('bia', 84, 200, { pose: 'offer' }) +
    person('duda', 366, 200, { pose: 'point', flip: true }) +
    shape('M404 200l10-38h8l10 38ZM398 200h40', paint.red)
  );
}

const waves = (y: number, color: string) =>
  group('waves', shape(`M-40 ${y}${repeat(14, () => 'q10-9 20 0t20 0')}V210H-40Z`, color));

// Um objeto grande por curso, ao lado de quem estuda.
const courseObjects = {
  civil: () =>
    waves(178, paint.blue) +
    shape('M110 190V52h14v138ZM296 190V52h14v138Z', paint.gray) +
    line('M30 132Q74 116 117 56 210 176 303 56 346 116 400 132', paint.red, 5) +
    repeat(9, (i) =>
      shape(`M${134 + i * 19} 134V${[80, 95, 106, 113, 116, 113, 106, 95, 80][i]}`),
    ) +
    box(10, 132, 400, 14, paint.metal),
  environmental: () =>
    shape('M250 200l8-120h8l8 120Z', paint.white) +
    place(
      262,
      78,
      group(
        'spin',
        repeat(
          3,
          (i) =>
            `<g transform="rotate(${i * 120})">${shape('M-5 0Q-10-40 0-72 10-40 5 0Z', paint.white)}</g>`,
        ) + disc(0, 0, 7, paint.yellow),
      ),
    ) +
    tree(150, 1.15) +
    tree(360, 0.9, '#64ab60'),
  electrical: () =>
    shape(
      'M170 200L200 40h20l30 160M176 168h68M184 126h52M192 84h36M170 200l74-32M244 168l-8-42M250 200l-74-32M184 126l44-42M236 126l-44-42',
      'none',
    ) +
    shape('M150 66h120l-10 8H160ZM156 100h108l-8 8h-92Z', paint.metal) +
    line('M0 92Q80 116 156 72M264 72Q350 116 420 86', ink, 2.4) +
    group('blink', shape('M326 60l-26 48h20l-8 44 34-56h-20l14-36Z', paint.yellow)),
  computing: () =>
    box(130, 44, 200, 120, '#222e84', 6) +
    line('M150 70h52M166 88h74M166 106h44M150 124h60', paint.white, 6) +
    line('M214 70h42M252 88h50M222 106h70', paint.yellow, 6) +
    group('blink', flat('M222 116h11v16h-11Z', paint.yellow)) +
    shape('M206 164h48l8 26h-64Z', paint.metal) +
    box(180, 190, 100, 10, paint.gray),
  mechanical: () => {
    const wheel = (x: number, y: number, r: number, color: string, name: string) =>
      place(
        x,
        y,
        group(
          name,
          repeat(
            10,
            (i) =>
              `<rect x="-8" y="${-r - 11}" width="16" height="18" fill="${color}" stroke="${ink}" stroke-width="2.4" transform="rotate(${i * 36})"/>`,
          ) +
            disc(0, 0, r, color) +
            disc(0, 0, r * 0.36, paint.white),
        ),
      );
    return wheel(186, 122, 52, paint.metal, 'spin') + wheel(292, 86, 36, paint.yellow, 'spin-back');
  },
  mechatronics: () =>
    box(150, 172, 90, 28, paint.metal) +
    place(
      195,
      172,
      group(
        'reach',
        tube('M0 0L-24-70', paint.yellow, 14) +
          tube('M-24-70L58-104', paint.yellow, 11) +
          disc(-24, -70, 12, paint.metal) +
          shape('M58-104l18-14M58-104l22 6', 'none') +
          disc(58, -104, 8, paint.metal),
      ),
    ) +
    disc(195, 172, 14, paint.metal) +
    box(292, 150, 50, 50, paint.lightWood) +
    shape('M292 166h50M317 150v16'),
  naval: () =>
    group(
      'rock',
      shape('M110 140h220l-28 44H140Z', paint.red) +
        box(160, 104, 110, 36, paint.white) +
        repeat(4, (i) => disc(178 + i * 25, 122, 7, paint.glass)) +
        box(196, 62, 26, 42, paint.yellow) +
        flat('M197 74h24v10h-24Z', ink) +
        shape('M290 140V70') +
        shape('M290 72h34l-8 9 8 9h-34Z', '#222e84'),
    ) + waves(172, paint.blue),
  production: () =>
    box(90, 150, 270, 20, paint.metal, 10) +
    repeat(7, (i) => disc(108 + i * 39, 160, 7, paint.white)) +
    shape('M120 170v30M330 170v30') +
    repeat(3, (i) =>
      group(
        'belt',
        box(110 + i * 80, 106, 44, 44, [paint.lightWood, paint.yellow, paint.lightWood][i]) +
          shape(`M${110 + i * 80} 122h44`),
        i,
      ),
    ),
  chemical: () =>
    shape('M168 60h36v44l40 82q4 14-10 14h-96q-14 0-10-14l40-82Z', '#e9f6fd') +
    shape('M148 146h76l20 40q4 14-10 14h-96q-14 0-10-14Z', paint.green) +
    repeat(4, (i) => group('bubble', disc(166 + i * 14, 170 - (i % 2) * 10, 5, paint.white), i)) +
    box(160, 50, 52, 12, paint.metal) +
    shape('M290 96h28v96q-14 16-28 0Z', '#e9f6fd') +
    shape('M290 140h28v52q-14 16-28 0Z', paint.red),
  materials: () => {
    const atom = (x: number, y: number) => disc(x, y, 10, (x + y) % 3 ? paint.yellow : paint.blue);
    const points: [number, number][] = [
      [160, 90],
      [230, 90],
      [300, 90],
      [160, 150],
      [230, 150],
      [300, 150],
      [190, 60],
      [260, 60],
      [330, 60],
      [330, 120],
    ];
    return (
      group(
        'float',
        shape(
          'M160 90h140v60H160ZM160 90l30-30h140l-30 30M300 150l30-30V60M230 90v60M230 90l30-30',
          'none',
        ) + points.map(([x, y]) => atom(x, y)).join(''),
      ) + box(120, 184, 250, 16, paint.metal)
    );
  },
  mining: () =>
    shape('M210 200l30-96 30 96M222 164h36', 'none') +
    place(
      240,
      104,
      group(
        'nod',
        tube('M-84 14L84-14', paint.yellow, 11) +
          shape('M-96-2q-14 22 4 40l12-4V6Z', paint.red) +
          shape('M80-26h22v30H80Z', paint.metal),
      ),
    ) +
    shape('M150 140v60M142 200h16') +
    box(300, 160, 60, 40, '#222e84') +
    disc(330, 180, 12, paint.white),
};

export type CourseObject = keyof typeof courseObjects;

const course = (name: CourseObject, student: string) => () => student + courseObjects[name]();
const left = (
  who: 'ana' | 'bia' | 'caio' | 'duda' | 'eva' | 'fabio',
  pose: 'point' | 'wave' | 'offer' = 'point',
) => person(who, 62, 200, { pose });

export const areaScenes = {
  buffet: { width: 420, wall: 'peach', draw: buffet },
  sports: { width: 440, wall: 'sky', draw: sports },
  stage: { width: 460, wall: 'lilac', draw: stage },
  party: { width: 460, wall: 'sky', draw: party },
  campus: { width: 460, wall: 'sky', draw: campus },
  gears: { width: 430, wall: 'sky', draw: gears },
  jar: { width: 390, wall: 'mint', draw: jar },
  newsstand: { width: 330, wall: 'peach', draw: newsstand },
  shop: { width: 450, wall: 'peach', draw: shop },
  school: { width: 440, wall: 'sky', draw: school },
  stalls: { width: 480, wall: 'sun', draw: stalls },
  assembly: { width: 430, wall: 'lilac', draw: assembly },
  card: { width: 440, wall: 'lilac', draw: card },
  builder: { width: 450, wall: 'mint', draw: builder },
  civil: { width: 420, wall: 'sky', draw: course('civil', '') },
  environmental: { width: 420, wall: 'mint', draw: course('environmental', left('eva')) },
  electrical: { width: 420, wall: 'peach', draw: course('electrical', left('duda')) },
  computing: { width: 420, wall: 'lilac', draw: course('computing', left('bia', 'offer')) },
  mechanical: { width: 420, wall: 'sun', draw: course('mechanical', left('fabio')) },
  mechatronics: { width: 420, wall: 'lilac', draw: course('mechatronics', left('ana')) },
  naval: { width: 420, wall: 'sky', draw: course('naval', '') },
  production: { width: 420, wall: 'peach', draw: course('production', left('caio', 'offer')) },
  chemical: { width: 420, wall: 'sun', draw: course('chemical', left('eva', 'offer')) },
  materials: { width: 420, wall: 'mint', draw: course('materials', left('ana')) },
  mining: { width: 420, wall: 'sun', draw: course('mining', left('fabio')) },
} as const;
