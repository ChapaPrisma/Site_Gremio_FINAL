import { campusMap, project, unproject, type LatLon, type Point } from './campus-map';
import { distance, parsePath } from './campus-scene/geometry';

// Caminhos a pé dentro do campus, calculados no próprio aparelho sobre as ruas e os caminhos do mapa
// (src/data/campus-map.json). Nada sai do aparelho: o ponto que a pessoa toca não vai a servidor.
//
// Duas vias se ligam quando passam pelo mesmo ponto do desenho; o script que gera o mapa guarda todo
// cruzamento por isso. Um viaduto por cima de uma rua não liga as duas.

export type WalkingRoute = { points: LatLon[]; meters: number; minutes: number };

// 4,5 km/h, como no site antigo. As subidas não entram na conta.
const metersPerMinute = 75;
// Mais longe que isto de qualquer caminho, o ponto está fora do que o mapa conhece.
const farthest = 150;
const otherDoor = 45;

type Edge = { a: number; b: number };
type Network = { nodes: Point[]; links: { to: number; meters: number }[][]; edges: Edge[] };
// O ponto de um trecho mais perto de um lugar, e quanto falta até lá.
type Snap = { edge: Edge; at: Point; meters: number };

let network: Network | null = null;

function buildNetwork(): Network {
  const { layers } = campusMap;
  const keyOf = ({ x, y }: Point) => `${x},${y}`;
  const pairs = (layer: string) =>
    parsePath(layer).flatMap((way) => way.slice(1).map((end, i) => [way[i], end] as const));
  const closed = new Set(
    pairs(layers.closed).flatMap(([a, b]) => [
      `${keyOf(a)} ${keyOf(b)}`,
      `${keyOf(b)} ${keyOf(a)}`,
    ]),
  );

  const nodes: Point[] = [];
  const links: Network['links'] = [];
  const indexes = new Map<string, number>();
  const indexOf = (point: Point) => {
    const key = keyOf(point);
    const known = indexes.get(key);
    if (known !== undefined) return known;
    indexes.set(key, nodes.length);
    links.push([]);
    return nodes.push(point) - 1;
  };
  const edges: Edge[] = [];
  for (const [start, end] of [layers.majorRoads, layers.streets, layers.footpaths].flatMap(pairs)) {
    if (closed.has(`${keyOf(start)} ${keyOf(end)}`)) continue;
    const [a, b] = [indexOf(start), indexOf(end)];
    const meters = distance(start, end);
    links[a].push({ to: b, meters });
    links[b].push({ to: a, meters });
    edges.push({ a, b });
  }

  // Só a malha principal: um caminho solto, sem ligação com o resto, não leva a lugar nenhum.
  const seen = new Set<number>();
  let main = new Set<number>();
  for (const start of nodes.keys()) {
    if (seen.has(start)) continue;
    const part = new Set([start]);
    for (const node of part) for (const { to } of links[node]) part.add(to);
    for (const node of part) seen.add(node);
    if (part.size > main.size) main = part;
  }
  return { nodes, links, edges: edges.filter(({ a }) => main.has(a)) };
}

// Os trechos por onde dá para entrar na malha a partir de um lugar. Um prédio tem porta para mais de
// um lado: além do trecho mais perto, valem os que ficam só um pouco mais longe.
function snapsNear({ nodes, edges }: Network, point: Point): Snap[] {
  const snaps = edges.map((edge) => {
    const [a, b] = [nodes[edge.a], nodes[edge.b]];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const along = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1);
    const k = Math.min(1, Math.max(0, along));
    const at = { x: a.x + dx * k, y: a.y + dy * k };
    return { edge, at, meters: distance(point, at) };
  });
  const closest = snaps.reduce((best, { meters }) => Math.min(best, meters), Infinity);
  return closest > farthest ? [] : snaps.filter(({ meters }) => meters <= closest + otherDoor);
}

/**
 * Os caminhos a pé que saem de um ponto: a função devolvida dá o mais curto até cada destino.
 * null: o ponto está longe demais dos caminhos do campus.
 */
export function walkingRoutesFrom(origin: LatLon): ((destination: LatLon) => WalkingRoute) | null {
  const map = (network ??= buildNetwork());
  const { nodes, links } = map;
  const starts = snapsNear(map, project(origin));
  if (!starts.length) return null;

  // A distância da saída até cada cruzamento, melhorada até nenhuma mudar, e de onde se chega nele:
  // de outro cruzamento ou direto do ponto em que a saída entra na malha.
  const reached = nodes.map(() => Infinity);
  const cameFrom = new Map<number, number | Point>();
  const queue: number[] = [];
  const waiting = new Set<number>();
  const improve = (node: number, meters: number, from: number | Point) => {
    if (meters >= reached[node]) return;
    reached[node] = meters;
    cameFrom.set(node, from);
    if (waiting.has(node)) return;
    waiting.add(node);
    queue.push(node);
  };
  for (const { edge, at, meters } of starts) {
    for (const node of [edge.a, edge.b]) improve(node, meters + distance(at, nodes[node]), at);
  }
  for (const node of queue) {
    waiting.delete(node);
    for (const { to, meters } of links[node]) improve(to, reached[node] + meters, node);
  }

  return (destination) => {
    let best: { meters: number; points: () => Point[] } = { meters: Infinity, points: () => [] };
    const consider = (meters: number, points: () => Point[]) => {
      if (meters < best.meters) best = { meters, points };
    };
    for (const { edge, at, meters } of snapsNear(map, project(destination))) {
      for (const node of [edge.a, edge.b]) {
        consider(reached[node] + distance(nodes[node], at) + meters, () => [
          ...pathTo(node, nodes, cameFrom),
          at,
        ]);
      }
      // Saída e destino no mesmo trecho: nem passa por um cruzamento.
      const start = starts.find((item) => item.edge === edge);
      if (start) consider(start.meters + distance(start.at, at) + meters, () => [start.at, at]);
    }
    return {
      points: [origin, ...best.points().map(unproject), destination],
      meters: best.meters,
      minutes: Math.max(1, Math.round(best.meters / metersPerMinute)),
    };
  };
}

function pathTo(
  end: number,
  nodes: readonly Point[],
  cameFrom: ReadonlyMap<number, number | Point>,
): Point[] {
  const points: Point[] = [];
  let step: number | Point | undefined = end;
  while (typeof step === 'number') {
    points.unshift(nodes[step]);
    step = cameFrom.get(step);
  }
  return step ? [step, ...points] : points;
}

/** "640 m", "1,2 km". */
export const distanceLabel = (meters: number) =>
  meters < 1000
    ? `${Math.round(meters / 10) * 10} m`
    : `${(meters / 1000).toFixed(1).replace('.', ',')} km`;

/** O mesmo trajeto no Google Maps, que só abre se a pessoa tocar no link. */
export const googleMapsRoute = (from: LatLon, to: LatLon): `https://${string}` =>
  `https://www.google.com/maps/dir/?api=1&origin=${from.map((n) => n.toFixed(5)).join(',')}&destination=${to.join(',')}&travelmode=walking`;
