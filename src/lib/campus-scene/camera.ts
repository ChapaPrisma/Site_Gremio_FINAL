import type { Box } from '@/lib/campus-map';

// A câmera da maquete: gira em volta de um ponto do chão. Só contas, sem three.
// x para leste, y para cima, z para o sul (o y do mapa).

export type Spot = { x: number; y: number; z: number };

export type CameraView = {
  // O ponto do chão no meio da tela.
  x: number;
  z: number;
  distance: number;
  // Em radianos. 0: olhando para o norte.
  heading: number;
  // Em radianos. 0: na altura do chão; π/2: de cima.
  tilt: number;
};

// Abertura vertical da câmera, em graus. Fechada: a maquete parece vista de longe, sem distorcer.
export const fieldOfView = 30;

const minDistance = 160;
const maxDistance = 5200;
const minTilt = 0.22;
const maxTilt = 1.4;

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

export function clampCamera(view: CameraView, bounds: Box): CameraView {
  return {
    x: clamp(view.x, bounds.minX, bounds.maxX),
    z: clamp(view.z, bounds.minY, bounds.maxY),
    distance: clamp(view.distance, minDistance, maxDistance),
    heading: view.heading,
    tilt: clamp(view.tilt, minTilt, maxTilt),
  };
}

export function cameraPosition({ x, z, distance, heading, tilt }: CameraView): Spot {
  const ground = Math.cos(tilt) * distance;
  return {
    x: x + Math.sin(heading) * ground,
    y: Math.sin(tilt) * distance,
    z: z + Math.cos(heading) * ground,
  };
}

/** Anda pelo chão: dx e dy em pixels de tela, numa tela com height pixels de altura. */
export function panCamera(view: CameraView, dx: number, dy: number, height: number): CameraView {
  const metersPerPixel =
    (2 * view.distance * Math.tan((fieldOfView * Math.PI) / 360)) / Math.max(1, height);
  const right = -dx * metersPerPixel;
  const forward = (dy * metersPerPixel) / Math.max(0.4, Math.sin(view.tilt));
  const sin = Math.sin(view.heading);
  const cos = Math.cos(view.heading);
  return {
    ...view,
    x: view.x + right * cos - forward * sin,
    z: view.z - right * sin - forward * cos,
  };
}

// Folga da borda da tela, em fração da metade da tela.
export type Margins = { x: number; top: number; bottom: number };

/** A vista mais próxima, no ângulo dado, em que todos os pontos cabem na tela. */
export function fitCamera(
  spots: readonly Spot[],
  angle: Pick<CameraView, 'heading' | 'tilt'>,
  aspect: number,
  margins: Margins,
): CameraView {
  const { heading, tilt } = angle;
  const [sinH, cosH] = [Math.sin(heading), Math.cos(heading)];
  const [sinT, cosT] = [Math.sin(tilt), Math.cos(tilt)];
  const vertical = Math.tan((fieldOfView * Math.PI) / 360);
  const horizontal = vertical * aspect;
  const top = 1 - margins.top;
  const bottom = 1 - margins.bottom;

  let x = spots.reduce((sum, p) => sum + p.x, 0) / spots.length;
  let z = spots.reduce((sum, p) => sum + p.z, 0) / spots.length;
  let distance = minDistance;
  // Cada volta recua o que falta e centra o que sobrou; em poucas voltas a vista assenta.
  for (let round = 0; round < 12; round++) {
    const seen = spots.map((p) => {
      const dx = p.x - x;
      const dz = p.z - z;
      return {
        right: dx * cosH - dz * sinH,
        up: p.y * cosT - (dx * sinH + dz * cosH) * sinT,
        depth: -p.y * sinT - (dx * sinH + dz * cosH) * cosT,
      };
    });
    distance = Math.max(
      minDistance,
      ...seen.map((p) =>
        Math.max(
          Math.abs(p.right) / (horizontal * (1 - margins.x)) - p.depth,
          (p.up > 0 ? p.up / top : -p.up / bottom) / vertical - p.depth,
        ),
      ),
    );
    const across = seen.map((p) => p.right / (distance + p.depth) / horizontal);
    const along = seen.map((p) => p.up / (distance + p.depth) / vertical);
    const shiftX = ((Math.min(...across) + Math.max(...across)) / 2) * horizontal * distance;
    const middle = (top - bottom) / 2;
    const shiftY =
      (((Math.min(...along) + Math.max(...along)) / 2 - middle) * vertical * distance) / sinT;
    x += shiftX * cosH - shiftY * sinH;
    z += -shiftX * sinH - shiftY * cosH;
  }
  return { x, z, distance, heading, tilt };
}

/** Entre duas vistas (k de 0 a 1), girando pelo lado mais curto. */
export function blendCamera(from: CameraView, to: CameraView, k: number): CameraView {
  const eased = 1 - (1 - k) ** 4;
  const mix = (a: number, b: number) => a + (b - a) * eased;
  const turn = Math.atan2(Math.sin(to.heading - from.heading), Math.cos(to.heading - from.heading));
  return {
    x: mix(from.x, to.x),
    z: mix(from.z, to.z),
    distance: mix(from.distance, to.distance),
    heading: from.heading + turn * eased,
    tilt: mix(from.tilt, to.tilt),
  };
}
