// Azulejos: poucas formas (quarto de círculo, folha, círculo, triângulo), giradas dentro de um
// quadrado de 100 por 100. Cada grupo de extensão tem o seu, e cada data da Agenda usa o do tipo
// dela. O mesmo vale para a parede de parcerias (cada azulejo é um grupo), o azulejo de cada turma e a
// linha do tempo do Grêmio. Só como mosaico da capa do Início e estampa da Loja ele é só bonito.

export type TileShape =
  | 'quarter'
  | 'rings'
  | 'leaf'
  | 'corners'
  | 'moons'
  | 'dot'
  | 'flower'
  | 'waves'
  | 'half'
  | 'checker';

// Forma, giro (em quartos de volta), fundo, cor principal e cor de apoio.
export type TileSpec = {
  shape: TileShape;
  turn?: number;
  background: string;
  main: string;
  accent?: string;
};

const tileColors = {
  blue: '#222e84',
  navy: '#141a4d',
  sky: '#a7cdf3',
  white: '#fbfcff',
  yellow: '#ffc72c',
  brick: '#dd4f27',
  green: '#2f8a57',
};

const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const circle = (cx: number, cy: number, r: number, fill: string) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;

const shapes: Record<TileShape, (main: string, accent: string, background: string) => string> = {
  quarter: (main) => path('M0 0H100A100 100 0 0 1 0 100Z', main),
  rings: (main, accent, background) =>
    path('M0 0H100A100 100 0 0 1 0 100Z', main) +
    path('M0 0H64A64 64 0 0 1 0 64Z', background) +
    path('M0 0H32A32 32 0 0 1 0 32Z', accent),
  leaf: (main, accent) =>
    path('M0 0A100 100 0 0 1 100 100A100 100 0 0 1 0 0Z', main) +
    `<path d="M0 0L100 100" stroke="${accent}" stroke-width="5"/>`,
  corners: (main, accent) =>
    path('M0 0H50A50 50 0 0 1 0 50Z', main) + path('M100 100H50A50 50 0 0 1 100 50Z', accent),
  moons: (main, accent) =>
    path('M0 0A50 50 0 0 0 100 0Z', main) + path('M0 100A50 50 0 0 1 100 100Z', accent),
  dot: (main, accent) => circle(50, 50, 38, main) + circle(50, 50, 17, accent),
  flower: (main, accent) =>
    path(
      'M50 50Q50 0 0 0Q0 50 50 50ZM50 50Q50 0 100 0Q100 50 50 50ZM50 50Q50 100 0 100Q0 50 50 50ZM50 50Q50 100 100 100Q100 50 50 50Z',
      main,
    ) + circle(50, 50, 13, accent),
  waves: (main) =>
    `<path d="M0 58A58 58 0 0 0 58 0M0 26A26 26 0 0 0 26 0M42 100A58 58 0 0 1 100 42M74 100A26 26 0 0 1 100 74" fill="none" stroke="${main}" stroke-width="15"/>`,
  half: (main, accent) => path('M0 0H50V100H0Z', main) + path('M50 0A50 50 0 0 1 50 100Z', accent),
  checker: (main, accent) =>
    path('M0 0H50V50H100V100H50V50H0Z', main) +
    circle(75, 25, 15, accent) +
    circle(25, 75, 15, accent),
};

export function tile({ shape, turn = 0, background, main, accent = main }: TileSpec): string {
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${background}"/><g transform="rotate(${turn * 90} 50 50)">${shapes[shape](main, accent, background)}</g></svg>`;
}

// ---------- Agenda: um desenho por trilha ----------

const trackTiles: TileSpec[] = [
  { shape: 'leaf', background: tileColors.sky, main: tileColors.blue, accent: tileColors.blue },
  { shape: 'dot', background: tileColors.brick, main: tileColors.white, accent: tileColors.white },
  { shape: 'quarter', background: tileColors.yellow, main: tileColors.blue },
  {
    shape: 'flower',
    background: tileColors.green,
    main: tileColors.white,
    accent: tileColors.yellow,
  },
  {
    shape: 'corners',
    background: tileColors.navy,
    main: tileColors.sky,
    accent: tileColors.yellow,
  },
];

// index: posição da trilha em tracksOf (ordem alfabética). day: quantos dias depois do começo do
// evento, para a semana de matrícula formar um desenho contínuo.
export const trackTile = (index: number, day = 0): string =>
  tile({ ...trackTiles[Math.max(0, index) % trackTiles.length], turn: day % 4 });

// ---------- Grupos: a área dá as cores, o lugar na área dá a forma ----------

const areaColors: [background: string, main: string, accent: string][] = [
  [tileColors.yellow, tileColors.blue, tileColors.white],
  [tileColors.brick, tileColors.white, tileColors.yellow],
  [tileColors.blue, tileColors.yellow, tileColors.white],
  [tileColors.green, tileColors.white, tileColors.yellow],
  [tileColors.navy, tileColors.sky, tileColors.yellow],
  [tileColors.sky, tileColors.blue, tileColors.white],
];
const groupShapes: TileShape[] = [
  'rings',
  'flower',
  'checker',
  'moons',
  'leaf',
  'corners',
  'half',
  'dot',
  'waves',
];

// Um número fixo para cada nome: o giro do azulejo não muda entre uma visita e outra.
const hash = (text: string) =>
  [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 2147483647, 7);

export function groupTile(name: string, areaIndex: number, indexInArea: number): string {
  const [background, main, accent] = areaColors[Math.max(0, areaIndex) % areaColors.length];
  const shape = groupShapes[(indexInArea + areaIndex * 2) % groupShapes.length];
  // Meio azulejo branco sumiria no fundo da página: nesse desenho, as cores trocam de lugar.
  const colors = shape === 'half' && main === tileColors.white ? [accent, main] : [main, accent];
  return tile({ shape, turn: hash(name) % 4, background, main: colors[0], accent: colors[1] });
}

// ---------- Painéis: azulejos sem dono, para a abertura do Início e as paredes ----------

const panelColors: [background: string, main: string, accent: string][] = [
  [tileColors.yellow, tileColors.blue, tileColors.white],
  [tileColors.sky, tileColors.blue, tileColors.white],
  [tileColors.white, tileColors.blue, tileColors.yellow],
  [tileColors.brick, tileColors.white, tileColors.yellow],
  [tileColors.navy, tileColors.sky, tileColors.yellow],
  [tileColors.green, tileColors.white, tileColors.yellow],
  [tileColors.yellow, tileColors.brick, tileColors.white],
];

// O mesmo número dá sempre o mesmo azulejo.
export function panelTile(index: number): string {
  const [background, main, accent] = panelColors[(index * 3) % panelColors.length];
  return tile({
    shape: groupShapes[(index * 5) % groupShapes.length],
    turn: (index * 7) % 4,
    background,
    main,
    accent,
  });
}

// ---------- Turmas: um padrão para cada curso e ano de formatura ----------

const classColors: [background: string, main: string, accent: string][] = [
  [tileColors.blue, tileColors.yellow, tileColors.white],
  [tileColors.green, tileColors.white, tileColors.yellow],
  [tileColors.yellow, tileColors.blue, tileColors.brick],
  [tileColors.navy, tileColors.sky, tileColors.yellow],
  [tileColors.brick, tileColors.white, tileColors.yellow],
  [tileColors.sky, tileColors.blue, tileColors.white],
  [tileColors.white, tileColors.blue, tileColors.brick],
  [tileColors.blue, tileColors.sky, tileColors.brick],
  [tileColors.yellow, tileColors.green, tileColors.white],
  [tileColors.navy, tileColors.yellow, tileColors.brick],
  [tileColors.white, tileColors.brick, tileColors.blue],
];
const classShapes: TileShape[] = [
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

// O curso dá as cores; o ano dá os dois desenhos e os giros. São 16 peças espelhadas, como num painel
// de azulejo de verdade. De 1903 a 2031, as 1.419 combinações dos 11 cursos são todas diferentes.
export function classTile(courseIndex: number, year: number): string {
  const [background, main, accent] = classColors[courseIndex % classColors.length];
  const outer = classShapes[year % 10];
  const inner = classShapes[(Math.floor(year / 10) + year * 3 + courseIndex) % 10];
  const turn = Math.floor(year / 100) + (Math.floor(year / 10) % 4);
  const piece = (x: number, y: number) => {
    const middle = x > 0 && x < 3 && y > 0 && y < 3;
    // Cada quarto do painel é o espelho do outro.
    const quadrant = x < 2 ? (y < 2 ? 0 : 3) : y < 2 ? 1 : 2;
    const [ground, front] = (x + y) % 2 === 0 || middle ? [background, main] : [main, background];
    return `<g transform="translate(${x * 100} ${y * 100}) rotate(${((quadrant + turn) % 4) * 90} 50 50)"><rect width="100" height="100" fill="${ground}"/>${shapes[middle ? inner : outer](front, accent, ground)}</g>`;
  };
  let content = '';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) content += piece(x, y);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${content}</svg>`;
}
