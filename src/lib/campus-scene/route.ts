import type { Point } from '@/lib/campus-map';

import { distance } from './geometry';

// O trajeto de uma linha de ônibus na maquete: só o trecho dentro do campus, que é o que ela mostra.

// Trechos seguidos por onde o ônibus passa e a distância de cada ponto desde o começo de tudo.
export type Track = { runs: { points: Point[]; at: number[] }[]; length: number };

const step = 8;
// Pedaços menores que isto são o traçado raspando a borda do campus.
const minRun = 60;

/** A mesma linha com um ponto a cada poucos metros, para ela se desenhar num ritmo só. */
export const inSteps = (points: readonly Point[]): Point[] =>
  points.flatMap((end, index) => {
    const start = points[index - 1] ?? end;
    const pieces = Math.max(1, Math.ceil(distance(start, end) / step));
    return Array.from({ length: pieces }, (_, i) => {
      const k = (i + 1) / pieces;
      return { x: start.x + (end.x - start.x) * k, y: start.y + (end.y - start.y) * k };
    });
  });

/** Corta o trajeto na borda do campus. `inside` diz se um ponto está no campus. */
export function trackInside(
  segments: readonly (readonly Point[])[],
  inside: (point: Point) => boolean,
): Track {
  const runs: Point[][] = [];
  for (const segment of segments) {
    let run: Point[] = [];
    const finish = () => {
      if (run.length > 1) runs.push(run);
      run = [];
    };
    segment.forEach((end, index) => {
      const start = segment[index - 1];
      if (!start) return;
      const pieces = Math.max(1, Math.ceil(distance(start, end) / step));
      for (let i = index === 1 ? 0 : 1; i <= pieces; i++) {
        const k = i / pieces;
        const point = { x: start.x + (end.x - start.x) * k, y: start.y + (end.y - start.y) * k };
        if (inside(point)) run.push(point);
        else finish();
      }
    });
    finish();
  }

  let length = 0;
  const track: Track = { runs: [], length: 0 };
  for (const points of runs) {
    const from = length;
    const at = points.map((point, i) => (length += i ? distance(points[i - 1], point) : 0));
    if (length - from < minRun) length = from;
    else track.runs.push({ points, at });
  }
  return { ...track, length };
}

/** Onde está o ônibus depois de andar `traveled` metros (dá a volta no fim) e para onde aponta. */
export function positionOn(track: Track, traveled: number): (Point & { angle: number }) | null {
  if (!track.length) return null;
  const along = ((traveled % track.length) + track.length) % track.length;
  const run = track.runs.find(({ at }) => along <= at[at.length - 1]);
  if (!run) return null;
  const next = Math.max(
    1,
    run.at.findIndex((value) => value >= along),
  );
  const [a, b] = [run.points[next - 1], run.points[next]];
  const k = Math.max(0, along - run.at[next - 1]) / (run.at[next] - run.at[next - 1] || 1);
  // A direção olha um pouco à frente e atrás, para o ônibus fazer a curva em vez de dar um salto.
  const ahead = run.points[Math.min(run.points.length - 1, next + 2)];
  const behind = run.points[Math.max(0, next - 2)];
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    angle: -Math.atan2(ahead.y - behind.y, ahead.x - behind.x),
  };
}
