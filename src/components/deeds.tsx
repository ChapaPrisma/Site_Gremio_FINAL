import { StyleSheet, View } from 'react-native';

import { scenes, type SceneName } from '@/art/scenes';
import { Fonts, Spacing } from '@/constants/theme';
import { useScrollMotion } from '@/lib/scroll-motion';
import type { MotionSetup } from '@/lib/scroll-motion.web';
import { deeds, type Deed } from '@/lib/union';
import { webClass } from '@/lib/web-class';

import { SceneArt } from './scene';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

// O que o Grêmio já faz, em quadros: a cena, o tamanho da coisa e o nome dela. O número conta do zero
// quando o quadro entra na tela.

const panels: { deed: Deed; scene: SceneName; wide: boolean }[] = [
  { deed: deeds.school, scene: 'school', wide: true },
  { deed: deeds.languages, scene: 'languages', wide: false },
  { deed: deeds.classes, scene: 'classroom', wide: false },
  { deed: deeds.girls, scene: 'chemical', wide: true },
];

const formatted = (value: number) => value.toLocaleString('pt-BR');

const setup: MotionSetup = ({ gsap, root, scroller, below }) => {
  for (const panel of root.querySelectorAll<HTMLElement>('.deed')) {
    if (!below(panel)) continue;
    const number = panel.querySelector<HTMLElement>('.deed-value');
    const art = panel.querySelector('.deed-art');
    if (!number || !art) continue;
    const text = number.textContent ?? '';
    const end = Number(text.replace(/\D/g, ''));
    const counter = { value: 0 };
    gsap
      .timeline({ scrollTrigger: { trigger: panel, scroller, start: 'top 78%', once: true } })
      .from(art, { yPercent: 45, duration: 0.8, ease: 'back.out(1.3)' })
      .to(
        counter,
        {
          value: end,
          duration: 1.1,
          ease: 'power2.out',
          onUpdate: () => {
            number.textContent =
              formatted(Math.round(counter.value)) + (text.includes('+') ? '+' : '');
          },
        },
        0,
      );
  }
};

export function Deeds() {
  const ref = useScrollMotion(setup);
  return (
    <View ref={ref} role="list" style={[styles.grid, webClass('deeds')]}>
      {panels.map(({ deed, scene, wide }) => (
        <Panel key={deed.name} deed={deed} scene={scene} wide={wide} />
      ))}
    </View>
  );
}

function Panel({ deed, scene, wide }: { deed: Deed; scene: SceneName; wide: boolean }) {
  return (
    <Toned
      tone={scenes[scene].wall}
      role="listitem"
      style={styles.panel}
      classes={['deed', 'live', wide && 'deed-wide']}>
      <View style={[styles.text, webClass('deed-text')]}>
        <ThemedText role="heading" aria-level={3} type="heading">
          {deed.name}
        </ThemedText>
        {/* O leitor de tela lê o número final; quem conta é só o desenho dele. */}
        <ThemedText>
          <ThemedText style={[styles.value, webClass('deed-value')]} themeColor="heading">
            {formatted(deed.value)}
            {deed.plus ? '+' : ''}
          </ThemedText>
          {'\n'}
          {deed.label}
        </ThemedText>
      </View>
      <View aria-hidden style={[styles.art, webClass('deed-art')]}>
        <SceneArt name={scene} />
      </View>
    </Toned>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: Spacing.three,
  },
  panel: {
    overflow: 'hidden',
    justifyContent: 'space-between',
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  text: {
    paddingHorizontal: Spacing.four,
    maxWidth: 440,
    gap: Spacing.one,
  },
  value: {
    fontFamily: Fonts.heading,
    fontSize: 72,
    lineHeight: 78,
    letterSpacing: -3,
    fontVariant: ['tabular-nums'],
  },
  art: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'flex-end',
    paddingHorizontal: Spacing.three,
  },
});
