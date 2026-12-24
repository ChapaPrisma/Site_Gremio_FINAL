import { useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

// Os números de uma seção contam do zero até o valor escrito quando entram na tela, uma vez. O que a
// pessoa já está vendo não zera, e quem pede menos movimento vê o número pronto.

const duration = 1100;
// Vinte trocas por segundo bastam para parecer contínuo e custam um terço de sessenta.
const interval = 50;

export function useCountUp(selector: string): RefObject<ComponentRef<typeof View> | null> {
  const ref = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    const root = ref.current as unknown as HTMLElement | null;
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const texts = new Map<Element, string>();
    let frame = 0;
    let last = 0;
    const running = new Map<Element, number>();

    const step = (now: number) => {
      if (now - last < interval) {
        frame = requestAnimationFrame(step);
        return;
      }
      last = now;
      for (const [element, start] of running) {
        const progress = Math.min(1, Math.max(0, now - start) / duration);
        const text = texts.get(element)!;
        const value = Number(text.replace(/\D/g, '')) * (1 - (1 - progress) ** 3);
        element.textContent =
          progress === 1
            ? text
            : Math.round(value).toLocaleString('pt-BR') + (text.endsWith('+') ? '+' : '');
        if (progress === 1) running.delete(element);
      }
      frame = running.size > 0 ? requestAnimationFrame(step) : 0;
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          running.set(target, performance.now());
          frame ||= requestAnimationFrame(step);
        }
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    for (const element of root.querySelectorAll(selector)) {
      if (element.getBoundingClientRect().top < innerHeight) continue;
      texts.set(element, element.textContent ?? '');
      observer.observe(element);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      // Quem sai no meio da conta deixa o número certo escrito.
      for (const element of running.keys()) element.textContent = texts.get(element)!;
    };
  }, [selector]);

  return ref;
}
