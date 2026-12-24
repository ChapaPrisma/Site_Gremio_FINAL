import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as Trigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

// Movimento ligado à rolagem, com o GSAP (docs/decisoes/0014-movimento-com-gsap.md). A biblioteca só
// é baixada depois que a página abriu, e só por quem não pediu menos movimento. Regras:
// - O HTML sai com tudo visível e no lugar: sem JavaScript, nada fica escondido.
// - Só entra em cena o que ainda está abaixo da tela ("below"): o que a pessoa já vê não some.

export type MotionTools = {
  gsap: typeof Gsap;
  ScrollTrigger: typeof Trigger;
  root: HTMLElement;
  // Quem rola é o <ScrollView> da tela, não a janela.
  scroller: HTMLElement;
  below: (element: Element) => boolean;
};
export type MotionSetup = (tools: MotionTools) => void;

export function useScrollMotion(setup: MotionSetup): RefObject<ComponentRef<typeof View> | null> {
  const ref = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    const root = ref.current as unknown as HTMLElement | null;
    const scroller = root?.closest<HTMLElement>('.screen');
    if (!root || !scroller) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let context: { revert: () => void } | undefined;
    let active = true;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (!active) return;
        gsap.registerPlugin(ScrollTrigger);
        const below = (element: Element) =>
          element.getBoundingClientRect().top > window.innerHeight;
        context = gsap.context(() => setup({ gsap, ScrollTrigger, root, scroller, below }), root);
      })
      // Sem a biblioteca (rede ruim), a página fica parada e completa.
      .catch(() => {});

    // Os dados do banco chegam depois e empurram o que vem abaixo: as posições são refeitas.
    const content = scroller.firstElementChild;
    const observer = new ResizeObserver(() => {
      if (context) import('gsap/ScrollTrigger').then((it) => it.ScrollTrigger.refresh());
    });
    if (content) observer.observe(content);

    return () => {
      active = false;
      observer.disconnect();
      context?.revert();
    };
    // Cada tela passa uma função fixa, declarada fora do componente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}
