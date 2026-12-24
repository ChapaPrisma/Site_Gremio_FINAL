import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  ShapeUtils,
  SRGBColorSpace,
  Vector2,
} from 'three';

import type { Point } from '@/lib/campus-map';

import { oriented, seededRandom, type Ring, type Shape } from './geometry';
import type { ModelBuilding } from './model';

// Transforma a planta (model.ts) em geometria do three. Cada função junta tudo o que tem a mesma
// cor numa geometria só, para a placa de vídeo desenhar de uma vez.

const windowWidth = 6;
const floorHeight = 4.5;

function toGeometry(positions: number[], normals: number[], uvs?: number[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  if (uvs) geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  return geometry;
}

const ringsOf = ({ outline, holes }: Shape): Ring[] => [
  oriented(outline, true),
  ...holes.map((hole) => oriented(hole, false)),
];

/** Superfícies planas (telhados, gramado, água), viradas para cima. */
export function flatGeometry(items: readonly { shape: Shape; height: number }[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  for (const { shape, height } of items) {
    const rings = ringsOf(shape).map((ring) => ring.map((p) => new Vector2(p.x, p.y)));
    const points = rings.flat();
    for (const [i, j, k] of ShapeUtils.triangulateShape(rings[0], rings.slice(1))) {
      const [a, b, c] = [points[i], points[j], points[k]];
      const up = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0;
      for (const p of up ? [a, b, c] : [a, c, b]) {
        positions.push(p.x, height, p.y);
        normals.push(0, 1, 0);
      }
    }
  }
  return toGeometry(positions, normals);
}

/** Paredes, do chão (ou de `base`) até a altura. A textura repete uma janela por vão e por andar. */
export function wallGeometry(buildings: readonly ModelBuilding[], base = 0) {
  const random = seededRandom(11);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  for (const { shape, height } of buildings) {
    const floors = Math.max(1, Math.round((height - base) / floorHeight)) / textureCells;
    const firstFloor = Math.floor(random() * textureCells) / textureCells;
    for (const ring of ringsOf(shape)) {
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        if (length < 0.1) return;
        const normal = [(b.y - a.y) / length, 0, (a.x - b.x) / length];
        const from = Math.floor(random() * textureCells) / textureCells;
        const to = from + Math.max(1, Math.round(length / windowWidth)) / textureCells;
        const corners = [
          [a, base, from, firstFloor],
          [b, height, to, firstFloor + floors],
          [b, base, to, firstFloor],
          [a, base, from, firstFloor],
          [a, height, from, firstFloor + floors],
          [b, height, to, firstFloor + floors],
        ] as const;
        for (const [point, y, u, v] of corners) {
          positions.push(point.x, y, point.y);
          normals.push(...normal);
          uvs.push(u, v);
        }
      });
    }
  }
  return toGeometry(positions, normals, uvs);
}

/** As quinas: o contorno do telhado e as arestas em pé onde a parede vira. */
export function edgeGeometry(buildings: readonly ModelBuilding[]) {
  const positions: number[] = [];
  for (const { shape, height } of buildings) {
    for (const ring of [shape.outline, ...shape.holes]) {
      ring.forEach((point, i) => {
        const before = ring[(i + ring.length - 1) % ring.length];
        const after = ring[(i + 1) % ring.length];
        positions.push(point.x, height, point.y, after.x, height, after.y);
        const turn =
          Math.atan2(after.y - point.y, after.x - point.x) -
          Math.atan2(point.y - before.y, point.x - before.x);
        if (Math.abs(Math.sin(turn)) > 0.4) {
          positions.push(point.x, 0, point.y, point.x, height, point.y);
        }
      });
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  return geometry;
}

/** Uma faixa no chão ao longo de cada linha, com as emendas arredondadas. */
export function ribbonGeometry(
  lines: readonly (readonly Point[])[],
  width: number,
  height: number,
  inside: (point: Point) => boolean = () => true,
) {
  const positions: number[] = [];
  const half = width / 2;
  const sides = 6;
  const push = (x: number, y: number) => positions.push(x, height, y);
  for (const line of lines) {
    line.forEach((b, i) => {
      const a = line[i - 1];
      if (!a || !inside(a) || !inside(b)) return;
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = (-(b.y - a.y) / length) * half;
      const ny = ((b.x - a.x) / length) * half;
      push(a.x + nx, a.y + ny);
      push(b.x + nx, b.y + ny);
      push(b.x - nx, b.y - ny);
      push(a.x + nx, a.y + ny);
      push(b.x - nx, b.y - ny);
      push(a.x - nx, a.y - ny);
      // Numa emenda quase reta, a rodinha não apareceria.
      const next = line[i + 1];
      if (next) {
        const turn = (b.x - a.x) * (next.y - b.y) - (b.y - a.y) * (next.x - b.x);
        if (Math.abs(turn) < 0.12 * length * Math.hypot(next.x - b.x, next.y - b.y)) return;
      }
      for (let k = 0; k < sides; k++) {
        const from = (k / sides) * Math.PI * 2;
        const to = ((k + 1) / sides) * Math.PI * 2;
        push(b.x, b.y);
        push(b.x + Math.cos(to) * half, b.y + Math.sin(to) * half);
        push(b.x + Math.cos(from) * half, b.y + Math.sin(from) * half);
      }
    });
  }
  return toGeometry(
    positions,
    positions.map((_, i) => (i % 3 === 1 ? 1 : 0)),
  );
}

// A textura das paredes: 16 × 16 janelas de 8 × 8 pixels.
const textureCells = 16;
const cellPixels = 8;

const isWindow = (x: number, y: number) => x >= 2 && x < 7 && y >= 2 && y < 6;

function gridTexture(colorAt: (cell: number, glass: boolean) => readonly [number, number, number]) {
  const size = textureCells * cellPixels;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = Math.floor(y / cellPixels) * textureCells + Math.floor(x / cellPixels);
      const color = colorAt(cell, isWindow(x % cellPixels, y % cellPixels));
      data.set([...color, 255], (y * size + x) * 4);
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const channels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** Parede de uma cor com janelas de outra. */
export const wallTexture = (wall: string, glass: string) => {
  const [wallColor, glassColor] = [channels(wall), channels(glass)];
  return gridTexture((_cell, isGlass) => (isGlass ? glassColor : wallColor));
};

/** As janelas acesas à noite: umas sim, outras não. */
export function litTexture(glow: string) {
  const random = seededRandom(23);
  const lit = Array.from({ length: textureCells ** 2 }, () => random() < 0.45);
  const color = channels(glow);
  return gridTexture((cell, isGlass) => (isGlass && lit[cell] ? color : [0, 0, 0]));
}
