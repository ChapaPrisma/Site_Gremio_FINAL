import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { useScrollMotion } from '@/lib/scroll-motion';
import type { MotionSetup } from '@/lib/scroll-motion.web';
import { webClass } from '@/lib/web-class';

import { ButtonLink } from './button-link';
import { ThemedText } from './themed-text';

// Quem somos, no Início: a gravura da antiga sede, que cresce conforme a página passa por ela.

const setup: MotionSetup = ({ gsap, root, scroller }) => {
  gsap.fromTo(
    root.querySelector('.engraving'),
    { yPercent: 12, scale: 0.9 },
    {
      yPercent: -4,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        scroller,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
      },
    },
  );
};

export function HistoryTeaser() {
  return (
    <ToneContext value="brand">
      <Band />
    </ToneContext>
  );
}

function Band() {
  const theme = useTheme();
  const ref = useScrollMotion(setup);
  return (
    <View
      ref={ref}
      style={[
        styles.band,
        { backgroundColor: theme.background },
        webClass('tone-brand', 'history-band'),
      ]}>
      <View style={styles.inner}>
        <View style={styles.text}>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            Feito por alunos desde 1903
          </ThemedText>
          <ThemedText type="lead">
            O Grêmio Politécnico é uma associação de estudantes: representa os alunos da Poli, abre
            as portas da Escola para quem ainda não chegou e cuida de serviços do dia a dia no
            campus.
          </ThemedText>
          <ButtonLink href="/union">Conhecer o Grêmio</ButtonLink>
        </View>
        <View style={[styles.engraving, webClass('engraving')]}>
          <Image
            source={require('@/assets/images/photos/engraving.webp')}
            style={styles.image}
            contentFit="contain"
            alt="Gravura antiga da sede do Grêmio Politécnico, um prédio de seis andares"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: PageMargin,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 48,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 320,
    paddingVertical: 56,
    gap: Spacing.four,
  },
  engraving: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 320,
    maxWidth: 640,
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
