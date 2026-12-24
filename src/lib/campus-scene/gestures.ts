// Gestos da maquete no navegador, na mesma ideia dos do mapa em 2D (map-gestures.web.tsx):
// - Um dedo de lado gira. Um dedo para cima ou para baixo é da página, que continua rolando
//   (touch-action: pan-y, em src/global.css).
// - Dois dedos arrastam o chão, aproximam (pinça) e giram (torção).
// - Mouse: arrastar gira e inclina; com Shift ou o botão direito, arrasta o chão.
// - Roda do mouse: só com Ctrl (ou ⌘) aproxima. Sem ela, a página rola. A pinça do trackpad chega
//   ao navegador como roda com Ctrl.

export type GestureActions = {
  rotate: (radians: number, tilt?: number) => void;
  pan: (dx: number, dy: number) => void;
  zoom: (factor: number) => void;
  tap: (x: number, y: number) => void;
};

type Pointer = { x: number; y: number; startX: number; startY: number };

const dragThreshold = 6;
const radiansPerPixel = 0.006;

/** Liga os gestos ao elemento e devolve a função que os desliga. */
export function listenToGestures(element: HTMLElement, actions: GestureActions) {
  const pointers = new Map<number, Pointer>();
  // Um toque só conta como toque se nenhum dedo arrastou desde que o primeiro encostou.
  let dragged = false;
  const controller = new AbortController();
  const { signal } = controller;

  element.addEventListener(
    'pointerdown',
    (event) => {
      if (!pointers.size) dragged = false;
      const { clientX: x, clientY: y } = event;
      pointers.set(event.pointerId, { x, y, startX: x, startY: y });
    },
    { signal },
  );

  element.addEventListener(
    'pointermove',
    (event) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      const now = { ...before, x: event.clientX, y: event.clientY };
      if (!element.hasPointerCapture(event.pointerId)) {
        if (Math.hypot(now.x - now.startX, now.y - now.startY) < dragThreshold) return;
        element.setPointerCapture(event.pointerId);
        dragged = true;
      }
      const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
      pointers.set(event.pointerId, now);
      const dx = now.x - before.x;
      const dy = now.y - before.y;

      if (other) {
        const gapBefore = Math.hypot(before.x - other.x, before.y - other.y);
        const gapAfter = Math.hypot(now.x - other.x, now.y - other.y);
        const twist =
          Math.atan2(now.y - other.y, now.x - other.x) -
          Math.atan2(before.y - other.y, before.x - other.x);
        actions.pan(dx / 2, dy / 2);
        if (gapBefore > 0 && gapAfter > 0) actions.zoom(gapBefore / gapAfter);
        actions.rotate(Math.atan2(Math.sin(twist), Math.cos(twist)));
      } else if (event.pointerType === 'touch') {
        actions.rotate(-dx * radiansPerPixel);
      } else if (event.shiftKey || event.buttons === 2) {
        actions.pan(dx, dy);
      } else {
        actions.rotate(-dx * radiansPerPixel, dy * radiansPerPixel * 0.7);
      }
    },
    { signal },
  );

  const release = (event: PointerEvent) => {
    const pointer = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    if (event.type !== 'pointerup' || !pointer || dragged || event.button !== 0) return;
    const { left, top } = element.getBoundingClientRect();
    actions.tap(event.clientX - left, event.clientY - top);
  };
  element.addEventListener('pointerup', release, { signal });
  element.addEventListener('pointercancel', release, { signal });
  element.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });

  // Com dois dedos, o gesto é da maquete: o navegador não rola nem amplia a página.
  element.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1 && event.cancelable) event.preventDefault();
    },
    { signal, passive: false },
  );

  element.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      // A pinça do trackpad manda passos pequenos; a roda do mouse, de 100 em 100.
      const amount = Math.max(-60, Math.min(60, event.deltaY));
      actions.zoom(Math.exp(amount * 0.005));
    },
    { signal, passive: false },
  );

  return () => controller.abort();
}
