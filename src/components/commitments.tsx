import { StyleSheet, View } from 'react-native';

import { picket } from '@/art/pickets';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useScrollMotion } from '@/lib/scroll-motion';
import type { MotionSetup } from '@/lib/scroll-motion.web';
import { commitments } from '@/lib/union';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

// O que o Grêmio quer fazer, em placas: cada pessoa levanta uma. Embaixo, o que ela quer dizer e onde
// acompanhar.

const holders = [picket('eva'), picket('duda', true), picket('bia'), picket('fabio', true)];

const setup: MotionSetup = ({ gsap, root, scroller, below }) => {
  if (!below(root)) return;
  gsap.from(root.querySelectorAll('.picket'), {
    yPercent: 105,
    rotation: (index: number) => (index % 2 ? 9 : -9),
    duration: 0.75,
    ease: 'back.out(1.4)',
    stagger: 0.14,
    scrollTrigger: { trigger: root, scroller, start: 'top 72%', once: true },
  });
};

export function Commitments() {
  const theme = useTheme();
  const ref = useScrollMotion(setup);
  return (
    <View ref={ref} role="list" style={[styles.list, webClass('pickets')]}>
      {commitments.map((item, index) => (
        <View
          key={item.sign}
          role="listitem"
          style={[styles.item, webClass('live', 'picket-item')]}>
          <View style={styles.window}>
            <View style={[styles.picket, webClass('picket', index % 2 === 1 && 'picket-odd')]}>
              <View
                style={[
                  styles.sign,
                  { borderColor: theme.text, backgroundColor: theme.backgroundElement },
                ]}>
                <ThemedText
                  role="heading"
                  aria-level={3}
                  themeColor="heading"
                  style={[styles.words, webClass('picket-words')]}>
                  {item.sign}
                </ThemedText>
              </View>
              <Art svg={holders[index]} style={[styles.person, webClass('figure')]} />
            </View>
          </View>
          <View style={[styles.text, { borderColor: theme.border }]}>
            <ThemedText>{item.text}</ThemedText>
            <TextLink href={item.href} type="strong">
              {item.link}
            </TextLink>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
    rowGap: 40,
  },
  item: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
  },
  window: {
    overflow: 'hidden',
    paddingTop: 14,
    paddingHorizontal: 6,
  },
  picket: {
    alignItems: 'center',
  },
  sign: {
    width: '100%',
    minHeight: 112,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.two,
  },
  words: {
    fontFamily: Fonts.heading,
    fontSize: 27,
    lineHeight: 28,
    letterSpacing: -0.7,
    textAlign: 'center',
  },
  person: {
    width: '100%',
    maxWidth: 176,
    aspectRatio: 160 / 150,
  },
  text: {
    borderTopWidth: 4,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
});
