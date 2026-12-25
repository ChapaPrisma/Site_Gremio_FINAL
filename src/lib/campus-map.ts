import data from '@/data/campus-map.json';

// Dados e contas do mapa da Cidade Universitária. O desenho (prédios, ruas, caminhos, água)
// está em src/data/campus-map.json, gerado do OpenStreetMap por scripts/campus-map/build.mjs.
// Ele vai junto com o app: abre na hora e funciona sem internet. O componente que desenha é
// src/components/campus-map.tsx.
//
// Coordenadas do desenho: metros a partir do Biênio, x para leste e y para o sul (como no SVG).
// A projeção é a mesma do script; para a área do campus, o erro é de centímetros.

export type LatLon = readonly [lat: number, lon: number];
export type Point = { x: number; y: number };
export type Box = { minX: number; minY: number; maxX: number; maxY: number };

export const campusMap = {
  layers: data.layers,
  bounds: data.bounds as Box,
  source: data.source,
};

const [originLat, originLon] = data.origin;
const metersPerLon = 111320 * Math.cos((originLat * Math.PI) / 180);
const metersPerLat = 110540;

export function project([lat, lon]: LatLon): Point {
  return { x: (lon - originLon) * metersPerLon, y: (originLat - lat) * metersPerLat };
}

/** O contrário de project. */
export const unproject = ({ x, y }: Point): LatLon => [
  originLat - y / metersPerLat,
  originLon + x / metersPerLon,
];

/** O ponto do desenho, em latitude e longitude, em (px, py) da tela. */
export const positionAt = (
  view: MapView,
  px: number,
  py: number,
  width: number,
  height: number,
): LatLon =>
  unproject({
    x: view.cx + (px - width / 2) / view.scale,
    y: view.cy + (py - height / 2) / view.scale,
  });

/** A menor caixa que contém os pontos, com uma folga opcional em metros. Sem pontos, o mapa inteiro. */
export function boxAround(points: readonly LatLon[], margin = 0): Box {
  if (!points.length) return campusMap.bounds;
  const projected = points.map(project);
  const xs = projected.map((p) => p.x);
  const ys = projected.map((p) => p.y);
  return {
    minX: Math.min(...xs) - margin,
    minY: Math.min(...ys) - margin,
    maxX: Math.max(...xs) + margin,
    maxY: Math.max(...ys) + margin,
  };
}

/** Caminho SVG (atributo d) de uma linha em latitude e longitude, já projetada. */
export function linePath(points: readonly LatLon[]): string {
  return points
    .map((point, i) => {
      const { x, y } = project(point);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join('');
}

// O que a tela vê: o centro (em metros) e a escala (pixels por metro).
export type MapView = { cx: number; cy: number; scale: number };

// Até onde dá para aproximar: 4 px por metro mostra a porta de um prédio.
const maxScale = 4;

/** A vista que enquadra a caixa numa tela de width × height pixels, com padding pixels de folga. */
export function fitView(box: Box, width: number, height: number, padding = 0): MapView {
  const scale = Math.min(
    (width - 2 * padding) / (box.maxX - box.minX),
    (height - 2 * padding) / (box.maxY - box.minY),
    maxScale,
  );
  return { cx: (box.minX + box.maxX) / 2, cy: (box.minY + box.maxY) / 2, scale };
}

/**
 * Mantém a vista dentro do mapa: não afasta mais do que o mapa inteiro nem aproxima além de
 * maxScale, e o centro não sai do desenho.
 */
export function clampView(view: MapView, width: number, height: number): MapView {
  const { minX, minY, maxX, maxY } = campusMap.bounds;
  const minScale = fitView(campusMap.bounds, width, height).scale;
  const scale = Math.min(Math.max(view.scale, minScale), maxScale);
  const clamp = (value: number, low: number, high: number) =>
    low > high ? (low + high) / 2 : Math.min(Math.max(value, low), high);
  return {
    scale,
    cx: clamp(view.cx, minX + width / 2 / scale, maxX - width / 2 / scale),
    cy: clamp(view.cy, minY + height / 2 / scale, maxY - height / 2 / scale),
  };
}

/** Aproxima (factor > 1) ou afasta mantendo parado o ponto da tela em (px, py). */
export function zoomAt(
  view: MapView,
  factor: number,
  px: number,
  py: number,
  width: number,
  height: number,
): MapView {
  const mx = view.cx + (px - width / 2) / view.scale;
  const my = view.cy + (py - height / 2) / view.scale;
  const scale = view.scale * factor;
  return { scale, cx: mx - (px - width / 2) / scale, cy: my - (py - height / 2) / scale };
}

/** O retângulo do desenho visível na tela, no formato do atributo viewBox do SVG. */
export function viewBox(view: MapView, width: number, height: number): string {
  const w = width / view.scale;
  const h = height / view.scale;
  return `${view.cx - w / 2} ${view.cy - h / 2} ${w} ${h}`;
}
