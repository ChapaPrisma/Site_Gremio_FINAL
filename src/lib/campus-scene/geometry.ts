import type { Point } from '@/lib/campus-map';

// Contas de polígonos e linhas da maquete do campus. Sem three e sem navegador, para testar direto.
// Mesmas coordenadas do mapa (src/lib/campus-map.ts): metros, x para leste e y para o sul.

export type Ring = readonly Point[];
// Um contorno e os buracos dentro dele, como os pátios internos de um prédio.
export type Shape = { outline: Ring; holes: Ring[] };

/** Lê um caminho SVG só com M, L, l e z, como os de src/data/campus-map.json. */
export function parsePath(d: string): Point[][] {
  const paths: Point[][] = [];
  const tokens = d.match(/[MLlz]|-?\d+(?:\.\d+)?/g) ?? [];
  let command = '';
  let x = 0;
  let y = 0;
  for (let i = 0; i < tokens.length;) {
    if (/[MLlz]/.test(tokens[i])) {
      command = tokens[i++];
      continue;
    }
    const a = Number(tokens[i++]);
    const b = Number(tokens[i++]);
    x = command === 'l' ? x + a : a;
    y = command === 'l' ? y + b : b;
    if (command === 'M') {
      paths.push([]);
      command = 'L';
    }
    paths.at(-1)?.push({ x, y });
  }
  return paths;
}

export function pointInRing(ring: Ring, { x, y }: Point): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export const pointInShape = (shape: Shape, point: Point) =>
  pointInRing(shape.outline, point) && !shape.holes.some((hole) => pointInRing(hole, point));

/** Área com sinal: positiva quando o contorno gira de x para y. */
export const signedArea = (ring: Ring) =>
  ring.reduce((sum, p, i) => {
    const next = ring[(i + 1) % ring.length];
    return sum + p.x * next.y - next.x * p.y;
  }, 0) / 2;

export function centerOf(ring: Ring): Point {
  const sum = ring.reduce((total, p) => ({ x: total.x + p.x, y: total.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / ring.length, y: sum.y / ring.length };
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Separa contornos de buracos: um anel dentro de outro maior é um buraco dele. */
export function toShapes(rings: Ring[]): Shape[] {
  const shapes: Shape[] = [];
  const largestFirst = rings
    .filter((ring) => ring.length > 2)
    .sort((a, b) => Math.abs(signedArea(b)) - Math.abs(signedArea(a)));
  for (const ring of largestFirst) {
    const parent = shapes.find((shape) => ring.every((point) => pointInRing(shape.outline, point)));
    if (parent) parent.holes.push(ring);
    else shapes.push({ outline: ring, holes: [] });
  }
  return shapes;
}

/** O mesmo anel, girando no sentido pedido. */
export const oriented = (ring: Ring, positive: boolean): Ring =>
  signedArea(ring) > 0 === positive ? ring : [...ring].reverse();

/** Números de 0 a 1 sempre na mesma sequência: a maquete sai igual em toda visita. */
export function seededRandom(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}
