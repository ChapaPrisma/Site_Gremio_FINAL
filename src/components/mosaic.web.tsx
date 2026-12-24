import { createElement, useEffect, useRef, type CSSProperties } from 'react';

import { panelTile } from '@/art/tiles';

import { minervaUrl } from './minerva-file';

// A abertura do Início: um painel de azulejos que se vira, peça por peça, até formar a Minerva. Ao
// passar o mouse (ou o dedo), as peças viram azulejo de novo por um instante. A virada da entrada é CSS
// (src/areas.css), para acontecer antes do JavaScript. Decorativo: o nome do Grêmio está escrito ao lado.

const columns = 9;
const rows = 7;
// A Minerva ocupa 7 por 7, a partir da segunda coluna. Os cantos dela são vazios: ali e nas pontas
// ficam azulejos, alguns poucos para o painel parecer inacabado de propósito.
const size = 7;
const offset = 1;
const always = new Set([
  '1,0',
  '7,0',
  '1,6',
  '7,6',
  '0,1',
  '0,4',
  '8,0',
  '8,2',
  '8,3',
  '8,5',
  '8,6',
]);
const empty = new Set(['0,0', '0,2', '0,3', '0,5', '0,6', '8,1', '8,4']);

const cells = Array.from({ length: columns * rows }, (_, index) => {
  const x = index % columns;
  const y = Math.floor(index / columns);
  const key = `${x},${y}`;
  if (empty.has(key)) return createElement('i', { key });
  const style = {
    '--d': `${((x + y) * 62 + ((x * 7 + y * 13) % 5) * 40).toString()}ms`,
  } as CSSProperties;
  const front = createElement('span', {
    className: 'mosaic-front',
    dangerouslySetInnerHTML: { __html: panelTile(x * 5 + y * 3) },
  });
  if (always.has(key)) return createElement('b', { key, className: 'mosaic-cell', style }, front);
  const back = createElement('span', {
    className: 'mosaic-back',
    style: {
      backgroundImage: `url("${minervaUrl}")`,
      backgroundPosition: `${((x - offset) / (size - 1)) * 100}% ${(y / (size - 1)) * 100}%`,
    },
  });
  return createElement(
    'b',
    { key, className: 'mosaic-cell mosaic-turns', style, 'data-row': y },
    createElement('span', { className: 'mosaic-card' }, front, back),
  );
});

export function Mosaic() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const turn = (event: PointerEvent) => {
      const cell = (event.target as Element).closest('.mosaic-turns');
      if (!cell) return;
      cell.classList.add('mosaic-turned');
      clearTimeout(timers.get(cell));
      timers.set(
        cell,
        setTimeout(() => cell.classList.remove('mosaic-turned'), 1100),
      );
    };
    // Ao sair da tela, a Minerva volta a ser azulejo, fileira por fileira.
    const scroller = root.closest('.screen');
    const turning = [...root.querySelectorAll<HTMLElement>('.mosaic-turns')];
    const onScroll = () => {
      const gone = (scroller!.scrollTop / root.offsetHeight) * (rows + 2) - 1.5;
      for (const cell of turning)
        cell.classList.toggle('mosaic-away', Number(cell.dataset.row) < gone);
    };
    root.addEventListener('pointerover', turn);
    scroller?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      root.removeEventListener('pointerover', turn);
      scroller?.removeEventListener('scroll', onScroll);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div ref={ref} className="mosaic" aria-hidden>
      {cells}
    </div>
  );
}
