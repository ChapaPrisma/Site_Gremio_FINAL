import { campusMap, project, type Box, type Point } from '@/lib/campus-map';

import {
  centerOf,
  distance,
  parsePath,
  pointInRing,
  pointInShape,
  seededRandom,
  signedArea,
  toShapes,
  type Shape,
} from './geometry';
import { cepeusp } from './places';
import type { SceneBuilding, SceneRestaurant } from './types';

// A maquete antes de virar desenho: o que há em cada lugar do campus e com que altura. A planta é a
// do mapa (OpenStreetMap). As alturas, as árvores e as filas são ilustrativas. Sem three.

export type ModelBuilding = { shape: Shape; height: number };
export type ModelPlace = {
  id: string;
  parts: ModelBuilding[];
  center: Point;
  height: number;
};
export type ModelTree = Point & { size: number; shade: number };

export type CampusModel = {
  ground: Shape[];
  water: Shape[];
  majorRoads: Point[][];
  streets: Point[][];
  footpaths: Point[][];
  // Os prédios sem nome na maquete.
  others: ModelBuilding[];
  poli: ModelPlace[];
  restaurants: (ModelPlace & { queue: Point })[];
  sports: ModelPlace & { area: Shape[]; courts: Shape[]; tracks: Shape[]; pools: Shape[] };
  trees: ModelTree[];
  lamps: Point[];
  bounds: Box;
  inside: (point: Point) => boolean;
};

const restaurantHeight = 18;
export const queueLength = 5;
export const queueSpacing = 17;

// Quadrados de chão com alguma coisa em cima: uma busca rápida por lugar livre.
class Occupancy {
  private readonly cell = 6;
  private readonly columns: number;
  private readonly taken: Uint8Array;

  constructor(private readonly bounds: Box) {
    this.columns = Math.ceil((bounds.maxX - bounds.minX) / this.cell) + 1;
    const rows = Math.ceil((bounds.maxY - bounds.minY) / this.cell) + 1;
    this.taken = new Uint8Array(this.columns * rows);
  }

  // Fora dos limites, -1 ou além do fim: a lista ignora a escrita, e a leitura dá undefined.
  private key(x: number, y: number) {
    const column = Math.round((x - this.bounds.minX) / this.cell);
    const row = Math.round((y - this.bounds.minY) / this.cell);
    return column < 0 || column >= this.columns || row < 0 ? -1 : row * this.columns + column;
  }

  disc({ x, y }: Point, radius: number) {
    for (let dx = -radius; dx <= radius; dx += this.cell) {
      for (let dy = -radius; dy <= radius; dy += this.cell) {
        if (Math.hypot(dx, dy) <= radius) this.taken[this.key(x + dx, y + dy)] = 1;
      }
    }
  }

  line(points: readonly Point[], radius: number) {
    points.forEach((end, i) => {
      const start = points[i - 1] ?? end;
      const pieces = Math.max(1, Math.ceil(distance(start, end) / this.cell));
      for (let k = 0; k <= pieces; k++) {
        this.disc(
          {
            x: start.x + ((end.x - start.x) * k) / pieces,
            y: start.y + ((end.y - start.y) * k) / pieces,
          },
          radius,
        );
      }
    });
  }

  area({ outline }: Shape, margin: number) {
    this.line([...outline, outline[0]], margin);
    const xs = outline.map((p) => p.x);
    const ys = outline.map((p) => p.y);
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += this.cell) {
      for (let y = Math.min(...ys); y <= Math.max(...ys); y += this.cell) {
        if (pointInRing(outline, { x, y })) this.taken[this.key(x, y)] = 1;
      }
    }
  }

  isFree({ x, y }: Point) {
    return this.taken[this.key(x, y)] === 0;
  }
}

const areaOf = (shape: Shape) => Math.abs(signedArea(shape.outline));

// O meio de tudo o que é do prédio, com os pedaços maiores pesando mais.
function centerOfParts(parts: readonly ModelBuilding[]): Point | null {
  const total = parts.reduce((sum, { shape }) => sum + areaOf(shape), 0);
  if (!total) return null;
  return parts.reduce(
    (sum, { shape }) => {
      const weight = areaOf(shape) / total;
      const center = centerOf(shape.outline);
      return { x: sum.x + center.x * weight, y: sum.y + center.y * weight };
    },
    { x: 0, y: 0 },
  );
}

function nearest<T>(items: readonly T[], measure: (item: T) => number): T {
  return items.reduce((best, item) => (measure(item) < measure(best) ? item : best));
}

export function buildCampusModel(
  buildings: readonly Pick<SceneBuilding, 'id' | 'position'>[],
  restaurants: readonly Pick<SceneRestaurant, 'id' | 'position'>[],
  treeCount: number,
): CampusModel {
  const random = seededRandom(5);
  const { layers } = campusMap;
  const ground = toShapes(parsePath(layers.campus));
  const inside = (point: Point) => ground.some((shape) => pointInShape(shape, point));

  const water = toShapes(parsePath(layers.water)).filter(
    ({ outline }) => outline.filter(inside).length > outline.length * 0.6,
  );
  const majorRoads = parsePath(layers.majorRoads);
  const streets = parsePath(layers.streets);
  const footpaths = parsePath(layers.footpaths);

  // Cada pedaço de prédio da Poli vai para o endereço mais próximo da lista.
  const poli = buildings.map(({ id, position }) => ({ id, at: project(position) }));
  const partsOf = new Map<string, ModelBuilding[]>(poli.map(({ id }) => [id, []]));
  for (const shape of toShapes(parsePath(layers.poliBuildings))) {
    const center = centerOf(shape.outline);
    const owner = nearest(poli, ({ at }) => distance(at, center));
    partsOf.get(owner.id)?.push({ shape, height: 17 + random() * 7 });
  }

  const others = toShapes(parsePath(layers.buildings))
    .filter(({ outline }) => inside(centerOf(outline)))
    .map((shape) => {
      const area = areaOf(shape);
      const height = area < 150 ? 7 : area < 900 ? 11 + random() * 7 : 13 + random() * 13;
      return { shape, height };
    });

  // O bandejão é o prédio em que o ponto cai ou, se ele cair fora, o mais próximo.
  const large = others.filter(({ shape }) => areaOf(shape) > 250);
  const homes = restaurants.map(({ id, position }) => {
    const at = project(position);
    const building = nearest(large, ({ shape }) =>
      pointInRing(shape.outline, at) ? -1 : distance(centerOf(shape.outline), at),
    );
    return { id, building };
  });
  const homeBuildings = new Set(homes.map(({ building }) => building));

  // O CEPEUSP: o terreno inteiro, com o que há dentro dele.
  const area = toShapes(parsePath(layers.cepeusp));
  const inSports = (shape: Shape) =>
    area.some((ring) => pointInShape(ring, centerOf(shape.outline)));
  const sportsShapes = (layer: string) => toShapes(parsePath(layer)).filter(inSports);
  const courts = sportsShapes(layers.courts);
  const tracks = sportsShapes(layers.tracks);
  const pools = sportsShapes(layers.pools);
  const sportsBuildings = others.filter(
    (building) => inSports(building.shape) && !homeBuildings.has(building),
  );

  const outline = ground.flatMap((shape) => shape.outline);
  const bounds = {
    minX: Math.min(...outline.map((p) => p.x)),
    maxX: Math.max(...outline.map((p) => p.x)),
    minY: Math.min(...outline.map((p) => p.y)),
    maxY: Math.max(...outline.map((p) => p.y)),
  };
  const occupied = new Occupancy(bounds);
  for (const { shape } of others) occupied.area(shape, 6);
  for (const parts of partsOf.values()) for (const { shape } of parts) occupied.area(shape, 6);
  for (const shape of water) occupied.area(shape, 6);
  for (const shape of [...courts, ...tracks, ...pools]) occupied.area(shape, 6);
  // A fila pode ficar na calçada ou no caminho, então ela procura lugar antes de marcar as ruas.
  const places = homes.map(({ id, building }) => {
    const center = centerOf(building.shape.outline);
    const queue = queueSpot(center, occupied);
    return {
      id,
      parts: [{ ...building, height: restaurantHeight }],
      center,
      height: restaurantHeight,
      queue,
    };
  });
  for (const { queue } of places) occupied.disc(queue, 70);
  for (const road of majorRoads) occupied.line(road, 24);
  for (const road of streets) occupied.line(road, 15);
  for (const path of footpaths) occupied.line(path, 8);
  for (const shape of ground) {
    for (const ring of [shape.outline, ...shape.holes]) occupied.line([...ring, ring[0]], 12);
  }

  const trees: ModelTree[] = [];
  for (let tries = 0; tries < treeCount * 30 && trees.length < treeCount; tries++) {
    const point = {
      x: bounds.minX + random() * (bounds.maxX - bounds.minX),
      y: bounds.minY + random() * (bounds.maxY - bounds.minY),
    };
    if (!occupied.isFree(point) || !inside(point)) continue;
    trees.push({ ...point, size: 0.65 + random() * 0.6, shade: random() });
  }

  return {
    ground,
    water,
    majorRoads,
    streets,
    footpaths,
    others: others.filter(
      (building) => !homeBuildings.has(building) && !sportsBuildings.includes(building),
    ),
    poli: poli.map(({ id, at }) => {
      const parts = partsOf.get(id) ?? [];
      const height = Math.max(8, ...parts.map((part) => part.height));
      return { id, parts, center: centerOfParts(parts) ?? at, height };
    }),
    restaurants: places,
    sports: {
      id: cepeusp.id,
      parts: sportsBuildings,
      center: centerOf(area[0].outline),
      height: 12,
      area,
      courts,
      tracks,
      pools,
    },
    trees,
    lamps: majorRoads.flatMap((road) => road.filter((point, i) => i % 2 === 0 && inside(point))),
    bounds,
    inside,
  };
}

// O lugar livre mais perto do bandejão onde a fila inteira cabe, de preferência ao sul dele, que é
// o lado que aparece na vista de abertura.
function queueSpot(center: Point, occupied: Occupancy): Point {
  const offsets = Array.from({ length: queueLength }, (_, i) => queueOffset(i));
  let best = { x: center.x, y: center.y + 60 };
  let bestCost = Infinity;
  for (let dy = -90; dy <= 130; dy += 6) {
    for (let dx = -130; dx <= 130; dx += 6) {
      const cost = Math.hypot(dx, dy < 20 ? dy * 2 : dy);
      if (cost >= bestCost) continue;
      const fits = offsets.every((offset) =>
        occupied.isFree({ x: center.x + dx + offset, y: center.y + dy }),
      );
      if (fits) {
        bestCost = cost;
        best = { x: center.x + dx, y: center.y + dy };
      }
    }
  }
  return best;
}

/** Quanto cada pessoa da fila fica para o lado do meio dela, em metros. */
export const queueOffset = (index: number) => (index - (queueLength - 1) / 2) * queueSpacing;
