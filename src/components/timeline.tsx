import { StyleSheet, View } from 'react-native';

import { panelTile } from '@/art/tiles';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { milestones } from '@/lib/union';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ThemedText } from './themed-text';

// A história em azulejos: um por marco, presos numa linha que se desenha com a rolagem
// (src/motion.css).

export function Timeline() {
  const theme = useTheme();
  return (
    <View style={webClass('timeline')}>
      <View
        aria-hidden
        style={[styles.line, { backgroundColor: theme.border }, webClass('timeline-line')]}
      />
      <View role="list" style={styles.list}>
        {milestones.map((item, index) => (
          <View key={item.year} role="listitem" style={[styles.item, webClass('timeline-item')]}>
            <Art svg={panelTile(index * 4 + 1)} style={[styles.tile, webClass('timeline-tile')]} />
            <View style={styles.text}>
              <ThemedText themeColor="heading" style={[styles.year, webClass('timeline-year')]}>
                {item.year}
              </ThemedText>
              <ThemedText type="lead" style={styles.what}>
                {item.text}
              </ThemedText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    top: 0,
    bottom: 40,
    left: 42,
    width: 4,
  },
  list: {
    gap: 36,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
  },
  tile: {
    width: 88,
    height: 88,
  },
  text: {
    flex: 1,
  },
  year: {
    fontFamily: Fonts.heading,
    fontSize: 46,
    lineHeight: 50,
    letterSpacing: -2,
  },
  what: {
    maxWidth: 480,
  },
});
