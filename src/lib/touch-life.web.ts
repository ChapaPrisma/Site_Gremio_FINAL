import { useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

// No computador, a cena se mexe quando o mouse passa por ela. Na tela de toque não há isso: aqui, cada
// peça ".live" ganha a classe "live-now" uma vez, quando chega ao meio da tela, e src/motion.css a trata
// como se o mouse estivesse em cima. Uma de cada vez, e nunca para quem pede menos movimento.

const pause = 800;

export function useTouchLife(): RefObject<ComponentRef<typeof View> | null> {
  const ref = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    const root = ref.current as unknown as HTMLElement | null;
    const scroller = root?.closest('.screen');
    if (!root || !scroller) return;
    if (!matchMedia('(hover: none) and (prefers-reduced-motion: no-preference)').matches) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const play = () => {
      timer = undefined;
      const next = Array.from(root.querySelectorAll('.live:not(.live-now)')).find((item) => {
        const box = item.getBoundingClientRect();
        const middle = (box.top + box.height / 2) / innerHeight;
        // De noite, o cômodo apagado fica quieto.
        return box.height > 0 && middle > 0.22 && middle < 0.72 && !item.closest('.room-dark');
      });
      if (!next) return;
      next.classList.add('live-now');
      timer = setTimeout(play, pause);
    };
    const wake = () => {
      timer ??= setTimeout(play, 200);
    };
    timer = setTimeout(play, 1500);
    scroller.addEventListener('scroll', wake, { passive: true });
    return () => {
      clearTimeout(timer);
      scroller.removeEventListener('scroll', wake);
    };
  }, []);

  return ref;
}
