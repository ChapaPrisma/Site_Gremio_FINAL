// Desenhos da bandeja, por tipo de comida. O nome do prato escolhe o desenho pelas primeiras regras
// que casam, então um prato novo no cardápio da USP não exige desenho novo. São ilustrativos: a
// tela avisa isso.

export type Dish = 'main' | 'rice' | 'side' | 'salad' | 'dessert';

// Sorteio sempre igual: cada desenho recomeça da mesma semente e sai idêntico em toda visita.
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const between = (min: number, max: number) => min + random() * (max - min);
const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
const repeat = (count: number, draw: () => string) => Array.from({ length: count }, draw).join('');

// Um ponto qualquer dentro do monte de comida.
function spot(rx = 125, ry = 60): [number, number] {
  const angle = random() * 2 * Math.PI;
  const distance = Math.sqrt(random());
  return [
    Math.round(160 + Math.cos(angle) * distance * rx),
    Math.round(88 + Math.sin(angle) * distance * ry),
  ];
}
const n = (value: number) => Math.round(value * 10) / 10;

const oval = (x: number, y: number, rx: number, ry: number, fill: string, turn = 0) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${turn ? ` transform="rotate(${n(turn)} ${n(x)} ${n(y)})"` : ''}/>`;
const circle = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;
const stroke = (d: string, color: string, width: number) =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
const mound = (color: string) => oval(160, 90, 132, 64, color);

const threads = (colors: string[], width: number, count: number) =>
  repeat(count, () => {
    const [x, y] = spot();
    return stroke(
      `M${x - 22} ${y}q${n(between(6, 16))} ${n(between(-24, 24))} ${n(between(24, 34))} 0t${n(between(10, 24))} ${n(between(-8, 8))}`,
      pick(colors),
      width,
    );
  });
const cubes = (colors: string[], size: number, count: number, rx?: number, ry?: number) =>
  repeat(count, () => {
    const [x, y] = spot(rx, ry);
    return `<rect x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" rx="${n(size / 5)}" transform="rotate(${n(between(0, 90))} ${x} ${y})" fill="${pick(colors)}"/>`;
  });
const slices = (colors: string[], count: number, radius = 27) =>
  repeat(count, () => {
    const [x, y] = spot(118, 54);
    return colors.map((color, i) => circle(x, y, radius * (1 - i * 0.24), color)).join('');
  });
const leaves = (colors: string[], count: number) =>
  repeat(count, () => {
    const [x, y] = spot();
    return `<path transform="translate(${x} ${y}) rotate(${n(between(0, 360))})" d="M-28 0q8-10 14-6t13-9 14 5 16 10q-6 12-16 10t-14 7-14-6-13-11Z" fill="${pick(colors)}"/>`;
  });
const florets = (stem: string, [dark, mid, light]: string[]) =>
  repeat(15, () => {
    const [x, y] = spot(112, 48);
    return (
      stroke(`M${x} ${y}v24`, stem, 12) +
      circle(x - 10, y, 13, dark) +
      circle(x + 10, y, 13, mid) +
      circle(x, y - 10, 14, light)
    );
  });
const around = (count: number, draw: (angle: number) => string) =>
  Array.from({ length: count }, (_, i) => draw((i * 360) / count)).join('');

// O molho do nome vai por cima do prato: acebolado, vinagrete, azeitona...
function sauce(name: string) {
  let out = '';
  if (/acebol|cebola/.test(name)) {
    out += repeat(8, () => {
      const [x, y] = spot(110, 50);
      return `<ellipse cx="${x}" cy="${y}" rx="${n(between(15, 24))}" ry="${n(between(8, 13))}" transform="rotate(${n(between(-40, 40))} ${x} ${y})" fill="none" stroke="#f6e3b4" stroke-width="5"/>`;
    });
  }
  if (/vinagrete|piment/.test(name)) out += cubes(['#d5321f', '#4c9a3d', '#fff'], 9, 46, 120, 56);
  if (/champi|cogum/.test(name)) out += slices(['#c9a37c', '#efe0c8'], 9, 15);
  if (/azeiton/.test(name)) out += slices(['#5d6b2a', '#a9402c'], 10, 10);
  if (/ervas|alho-por/.test(name)) out += cubes(['#3f7d38', '#6ba354'], 6, 40, 110, 50);
  return out;
}

const steak = (name: string) =>
  '<path d="M42 96C32 48 92 18 158 24s128 14 126 66-62 66-128 62S50 142 42 96Z" fill="#5c2c1c"/><path d="M58 90C54 54 98 34 158 38s110 14 108 50-54 50-110 48S62 128 58 90Z" fill="#8a4629"/>' +
  sauce(name);

const roast = (name: string) =>
  [76, 132, 188, 244]
    .map(
      (x) =>
        oval(x, 88, 50, 62, '#6d3626') +
        oval(x - 5, 88, 43, 54, '#a8604a') +
        stroke(`M${x - 28} 70q22 14 46-4M${x - 32} 98q26 12 52-6`, '#e7bfa6', 4),
    )
    .join('') + sauce(name);

function chicken(name: string) {
  const breaded = /empan|passar/.test(name);
  const [dark, light] = breaded ? ['#b9741d', '#e0a03a'] : ['#a9652a', '#dba066'];
  const pieces = [
    [104, 66, -14],
    [218, 72, 12],
    [158, 120, 4],
  ]
    .map(
      ([x, y, turn]) =>
        oval(x, y, 66, 36, dark, turn) +
        oval(x - 2, y - 4, 57, 28, light, turn) +
        (/grelh/.test(name)
          ? stroke(
              `M${x - 34} ${y + 8}l22-26M${x - 10} ${y + 12}l24-30M${x + 16} ${y + 12}l20-24`,
              '#8a4c1c',
              5,
            )
          : ''),
    )
    .join('');
  return pieces + (breaded ? cubes(['#f0bf63', '#c9821f'], 6, 50, 110, 56) : '') + sauce(name);
}

const sausage = (name: string) =>
  [
    [34, '#a83a24'],
    [78, '#bd4a2c'],
    [122, '#a83a24'],
  ]
    .map(
      ([y, color]) =>
        stroke(
          `M52 ${Number(y) + 8}Q160 ${Number(y) - 26} 268 ${Number(y) + 8}`,
          String(color),
          34,
        ) + stroke(`M62 ${y}Q160 ${Number(y) - 32} 250 ${Number(y) - 4}`, '#e58561', 5),
    )
    .join('') + sauce(name);

const burger = (name: string) =>
  [
    [108, 76],
    [212, 98],
  ]
    .map(
      ([x, y]) =>
        oval(x, y + 8, 70, 46, '#4a2416') +
        oval(x, y, 70, 44, '#7d4029') +
        (/mostarda/.test(name)
          ? stroke(`M${x - 44} ${y}q14-22 28 0t28 0 28 0`, '#f0b921', 9)
          : oval(x, y - 2, 46, 24, '#c9391f')),
    )
    .join('');

const meatballs = () =>
  mound('#c4442a') +
  [
    [96, 72],
    [160, 60],
    [224, 76],
    [124, 116],
    [192, 118],
  ]
    .map(([x, y]) => circle(x, y, 32, '#6f3621') + circle(x - 6, y - 7, 22, '#8f4a2f'))
    .join('');

const fish = () =>
  [
    [118, 64],
    [204, 112],
  ]
    .map(([x, y]) => oval(x, y, 82, 31, '#d8b98a', -8) + oval(x, y - 3, 72, 23, '#f5e6c8', -8))
    .join('') + cubes(['#d5321f', '#4c9a3d', '#e9a13a'], 15, 16, 120, 52);

const pie = () =>
  '<path d="M46 60h228v66q0 14-14 14H60q-14 0-14-14Z" fill="#7a3d24"/><path d="M46 92h228v14H46Z" fill="#b5552f"/><path d="M40 62q0-26 24-26h192q24 0 24 26v14H40Z" fill="#efc866"/>' +
  repeat(14, () => oval(between(60, 260), between(44, 68), between(8, 16), 4, '#d49a35'));

const strips = (name: string) => {
  const colors = /frango/.test(name)
    ? ['#dba066', '#c78343', '#e9ba84']
    : ['#6d3626', '#8a4629', '#a05a3a'];
  return (
    repeat(24, () => {
      const [x, y] = spot(112, 50);
      return `<rect x="${x - 32}" y="${y - 8}" width="64" height="17" rx="8" transform="rotate(${n(between(-50, 50))} ${x} ${y})" fill="${pick(colors)}"/>`;
    }) + sauce(name)
  );
};

const wedges = (tilt: number, draw: string, x: number, y: number) =>
  `<g transform="translate(${x} ${y}) rotate(${tilt})">${draw}</g>`;

// A primeira regra que casa com o nome vale. A última de cada lista aceita qualquer nome.
const rules: Record<Dish, [RegExp, (name: string) => string][]> = {
  main: [
    [/lingui/, sausage],
    [/hamb/, burger],
    [/almônd/, meatballs],
    [/peixe|tilápia|pescada/, fish],
    [/torta/, pie],
    [/tiras|estrogon|picad|cubos|xadrez|moíd/, strips],
    [/frango|coxa/, chicken],
    [/cupim|lagarto|pernil|lombo/, roast],
    [/./, steak],
  ],
  rice: [
    [
      /./,
      (name) => {
        const black = /preto/.test(name);
        return (
          oval(104, 92, 98, 62, '#fffdf6') +
          repeat(90, () => {
            const [x, y] = spot(90, 54);
            return oval(x - 56, y + 4, 8, 3, pick(['#e9e3d0', '#f6f1e2']), between(0, 180));
          }) +
          oval(236, 96, 78, 56, black ? '#231818' : '#5a2817') +
          repeat(30, () => {
            const [x, y] = spot(66, 42);
            const beans = black ? ['#3a2829', '#4a3435'] : ['#8a4526', '#743619'];
            return oval(x + 76, y + 8, 11, 7, pick(beans), between(0, 180));
          })
        );
      },
    ],
  ],
  side: [
    [
      /milho/,
      () =>
        mound('#e9b53a') +
        repeat(95, () => {
          const [x, y] = spot(130, 62);
          return circle(x, y, between(4, 7.5), pick(['#ffd34d', '#f6c02a', '#fbe08a']));
        }),
    ],
    [
      /macarr/,
      () => threads(['#f3d684', '#e9c162', '#f8e4a8'], 7, 60) + oval(160, 78, 64, 30, '#c9391f'),
    ],
    [
      /batata|mandioca/,
      () =>
        repeat(18, () => {
          const [x, y] = spot(116, 50);
          return (
            oval(x, y, 27, 18, '#c98d2b', between(-40, 40)) +
            oval(x - 2, y - 3, 21, 12, '#f2cd6b', between(-20, 20))
          );
        }),
    ],
    [
      /cuscuz|farofa/,
      () => mound('#e9b53a') + cubes(['#f6c02a', '#fbe08a', '#4c9a3d', '#d5321f'], 8, 90),
    ],
    [/brócolis/, () => florets('#a5c97a', ['#2f7a3c', '#3f8f4b', '#4ea35a'])],
    [/couve-flor/, () => florets('#dfe3b8', ['#f2ebd2', '#e8ddb8', '#fbf6e6'])],
    [
      /couve|escarola|espinafre/,
      () => mound('#1f5a34') + threads(['#2f7a45', '#1b4f2e', '#4c9a57'], 7, 64),
    ],
    [
      /acelga|repolho/,
      (name) =>
        threads(['#dcebc0', '#b8d58d', '#eef5df'], 9, 48) +
        (/cenoura/.test(name) ? threads(['#ef7d22'], 5, 22) : ''),
    ],
    [/cenoura|abóbora|quibebe/, () => cubes(['#ef7d22', '#f59a3f', '#d9661a'], 32, 32)],
    [/beterraba/, () => cubes(['#6e0f38', '#94204f', '#ad3a68'], 28, 34)],
    [/berinjela/, () => cubes(['#4a1d4f', '#e8d9b0', '#c9391f', '#6b2c70'], 27, 40)],
    [/chuchu|abobrinha|vagem/, () => cubes(['#6fa744', '#93c462', '#c6dd95'], 30, 34)],
    [/./, () => cubes(['#ef7d22', '#6fa744', '#f2cd6b', '#3f8f4b'], 24, 50)],
  ],
  salad: [
    [
      /alface|escarola|almeirão|agrião|catalonha|rúcula|mostarda/,
      (name) =>
        leaves(['#4f9440', '#79b657', '#a9d27a'], 32) +
        (/beterraba/.test(name) ? cubes(['#8d1748', '#a8265c'], 18, 13) : '') +
        (/tomate/.test(name) ? slices(['#c9391f', '#e8604a'], 7, 20) : ''),
    ],
    [/beterraba/, () => slices(['#6e0f38', '#94204f', '#ad3a68'], 13)],
    [
      /pepino/,
      (name) =>
        slices(['#2f7a3c', '#d9edb5', '#c0de93'], 13) +
        (/tomate/.test(name) ? slices(['#c9391f', '#e8604a'], 6, 22) : ''),
    ],
    [/cenoura/, () => threads(['#ef7d22', '#f59a3f', '#d9661a'], 7, 56)],
    [/repolho|acelga/, () => threads(['#dcebc0', '#c2d99a', '#f0f6e2'], 8, 56)],
    [/./, () => leaves(['#4f9440', '#79b657', '#a9d27a'], 32)],
  ],
  dessert: [
    [
      /maçã/,
      () =>
        '<path d="M160 52C132 28 92 44 94 90s36 74 66 62c30 12 64-16 66-62s-38-62-66-38Z" fill="#cf2b2b"/>' +
        stroke('M116 74q4-18 20-20', '#f08a7c', 8) +
        stroke('M160 54q0-22 12-36', '#5c3a1e', 7) +
        '<path d="M168 36q24-24 48-8-22 20-48 8Z" fill="#3f8a3c"/>',
    ],
    [
      /laranja|mexerica/,
      () =>
        circle(160, 92, 64, '#e8780f') +
        circle(160, 92, 55, '#fff0d2') +
        around(
          8,
          (angle) =>
            `<path d="M160 86 142 46q18-9 36 0Z" transform="rotate(${angle} 160 92)" fill="#f7951d"/>`,
        ),
    ],
    [/bananada|doce/, () => sweets('#7c3a16', '#a65425')],
    [
      /banana/,
      () =>
        '<path d="M72 44c10 74 98 112 178 66 8-6 2-18-8-15-56 14-112-8-140-62-8-14-32-8-30 11Z" fill="#f4c82f"/>' +
        stroke('M84 52c22 52 82 82 148 60', '#d49f1a', 6) +
        '<path d="M72 44 66 28l14-5 10 9Z" fill="#6b4a1c"/>',
    ],
    [
      /melancia/,
      () => {
        const wedge =
          '<path d="M-66-24Q0 100 66-24Z" fill="#2c7a3d"/><path d="M-60-28Q0 78 60-28Z" fill="#f2f0cf"/><path d="M-54-28Q0 66 54-28Z" fill="#e8394a"/>' +
          [
            [-24, -12],
            [0, -14],
            [24, -12],
            [-10, 4],
            [12, 4],
          ]
            .map(([x, y]) => oval(x, y, 3, 5, '#2a1216'))
            .join('');
        return wedges(-14, wedge, 104, 90) + wedges(12, wedge, 196, 90);
      },
    ],
    [
      /mel[ãa]o/,
      () => {
        const wedge =
          '<path d="M-66-32Q0 104 66-32Q0 28-66-32Z" fill="#e2b93b"/><path d="M-58-28Q0 86 58-28Q0 24-58-28Z" fill="#f8edbf"/>';
        return wedges(-12, wedge, 112, 92) + wedges(10, wedge, 200, 92);
      },
    ],
    [
      /abacaxi/,
      () =>
        [
          [112, 80],
          [206, 98],
        ]
          .map(
            ([x, y]) =>
              circle(x, y, 54, '#c98d1b') +
              circle(x, y, 47, '#fbdc55') +
              circle(x, y, 14, '#dfe3e8') +
              around(
                9,
                (angle) =>
                  `<path d="M${x} ${y - 20}v-20" stroke="#e5b52b" stroke-width="4" stroke-linecap="round" transform="rotate(${angle} ${x} ${y})"/>`,
              ),
          )
          .join(''),
    ],
    [/gelatina/, () => cubes(['#e02f4b', '#c91f3c', '#f0566d'], 40, 9, 84, 34)],
    [
      /biscoito|bolinho/,
      () =>
        [
          [118, 70],
          [204, 104],
        ]
          .map(
            ([x, y]) =>
              circle(x, y, 46, '#5a3018') +
              circle(x, y - 4, 42, '#7a4524') +
              repeat(7, () => circle(x + between(-26, 26), y - 4 + between(-26, 26), 5, '#3a1c0c')),
          )
          .join(''),
    ],
    [
      /pudim|manjar|flan/,
      () =>
        '<path d="M96 60h128l22 68q2 14-14 14H88q-16 0-14-14Z" fill="#f6e6bd"/><path d="M96 60q64-24 128 0l8 26q-14 16-26 0-10 24-26 2-16 18-28-2-16 20-34 0-14 12-28 0Z" fill="#8a4413"/>',
    ],
    [/leite/, () => sweets('#96561f', '#c98444')],
    [/./, () => sweets('#d9cdb8', '#fffaf0')],
  ],
};

function sweets(side: string, top: string) {
  return [
    [84, 70],
    [158, 58],
    [118, 108],
    [196, 104],
  ]
    .map(
      ([x, y]) =>
        `<rect x="${x}" y="${y - 26}" width="62" height="54" rx="9" fill="${side}"/><rect x="${x}" y="${y - 30}" width="62" height="44" rx="9" fill="${top}"/>`,
    )
    .join('');
}

export function food(dish: Dish, name: string): string {
  seed = 11;
  const lower = name.toLowerCase();
  const draw = rules[dish].find(([pattern]) => pattern.test(lower))?.[1];
  return `<svg viewBox="0 0 320 170">${draw?.(lower) ?? ''}</svg>`;
}
