import { useRef, type PointerEvent } from 'react';

import type { MapGesturesProps } from './map-gestures';

// Gestos do mapa do campus na web, com eventos de ponteiro do navegador. Faz o mesmo que
// map-gestures.tsx sem carregar o react-native-gesture-handler (e o reanimated, que vem com ele),
// que deixavam o código da página das circulares quase 7 vezes maior (1,17 MB contra 172 KB).
// - Mouse: arrasta em qualquer direção.
// - Toque: com um dedo, arrastar de lado move o mapa e arrastar para cima ou para baixo rola a
//   página (touch-action: pan-y); com dois dedos, arrasta e aproxima ou afasta com pinça.

type Pointer = { x: number; y: number; startX: number; startY: number };

// Quanto o ponteiro anda antes de virar arrasto. Até aí é um toque, que chega ao ponto do mapa.
const dragThreshold = 4;

export function MapGestures({ children, onPan, onZoom, onTap }: MapGesturesProps) {
  const pointers = useRef(new Map<number, Pointer>());

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const { clientX: x, clientY: y } = event;
    pointers.current.set(event.pointerId, { x, y, startX: x, startY: y });
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const all = pointers.current;
    const previous = all.get(event.pointerId);
    if (!previous) return;
    const current = { ...previous, x: event.clientX, y: event.clientY };
    const target = event.currentTarget;
    if (!target.hasPointerCapture(event.pointerId)) {
      if (Math.hypot(current.x - current.startX, current.y - current.startY) < dragThreshold)
        return;
      // Segura o ponteiro só depois que vira arrasto: um toque parado continua sendo um clique no
      // ponto do mapa embaixo dele.
      target.setPointerCapture(event.pointerId);
    }
    const others = [...all].filter(([id]) => id !== event.pointerId).map(([, p]) => p);
    all.set(event.pointerId, current);

    if (others.length === 0) {
      onPan(current.x - previous.x, current.y - previous.y);
      return;
    }
    // Dois dedos: o meio entre eles arrasta, e a distância entre eles dá o zoom.
    const other = others[0];
    const before = { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 };
    const after = { x: (current.x + other.x) / 2, y: (current.y + other.y) / 2 };
    const gapBefore = Math.hypot(previous.x - other.x, previous.y - other.y);
    const gapAfter = Math.hypot(current.x - other.x, current.y - other.y);
    onPan(after.x - before.x, after.y - before.y);
    if (gapBefore > 0) {
      const rect = target.getBoundingClientRect();
      onZoom(gapAfter / gapBefore, after.x - rect.left, after.y - rect.top);
    }
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const target = event.currentTarget;
    // Sem captura, o ponteiro não chegou a arrastar: foi um toque.
    if (event.type === 'pointerup' && !target.hasPointerCapture(event.pointerId)) {
      const rect = target.getBoundingClientRect();
      if (pointers.current.size === 1) onTap?.(event.clientX - rect.left, event.clientY - rect.top);
    }
    pointers.current.delete(event.pointerId);
  }

  return (
    <div
      style={{ flex: 1, display: 'flex', touchAction: 'pan-y', userSelect: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}>
      {children}
    </div>
  );
}
