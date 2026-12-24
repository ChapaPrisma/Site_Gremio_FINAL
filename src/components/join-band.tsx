import { StyleSheet, View } from 'react-native';

import { panelTile } from '@/art/tiles';
import { Spacing } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ButtonLink } from './button-link';
import { Photo, photoCredit } from './photo';
import { Section } from './section';
import { ThemedText } from './themed-text';

// "Quer fazer parte?": a foto da torcida atrás de um painel de azulejos. Na web, os azulejos viram e
// saem conforme a página rola (src/motion.css); alguns ficam nos cantos, como moldura. No app, só a
// moldura.

const columns = 6;
const rows = 4;
const stay = new Set([0, 5, 12, 18, 19, 23]);

export function JoinBand() {
  return (
    <Section>
      <View style={styles.row}>
        <View style={[styles.picture, webClass('reveal')]}>
          <Photo name="interusp" captioned={false} />
          <View aria-hidden pointerEvents="none" style={styles.panel}>
            {Array.from({ length: columns * rows }, (_, index) => (
              <Art
                key={index}
                svg={panelTile(index * 3 + 2)}
                style={[
                  styles.tile,
                  !stay.has(index) && styles.hidden,
                  webClass(!stay.has(index) && 'reveal-goes'),
                ]}
              />
            ))}
          </View>
        </View>
        <View style={styles.text}>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            Quer fazer parte?
          </ThemedText>
          <ThemedText type="lead">
            O Grêmio é feito por quem aparece. Dá para ajudar num projeto, escrever no jornal ou
            trazer uma ideia nova.
          </ThemedText>
          <View style={styles.actions}>
            <ButtonLink href="/union/contato">Falar com o Grêmio</ButtonLink>
            <ButtonLink href="/union/projetos" outline>
              Ver os projetos
            </ButtonLink>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {photoCredit}
          </ThemedText>
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 56,
    rowGap: 28,
  },
  picture: {
    flexGrow: 3,
    flexShrink: 1,
    flexBasis: 480,
    minWidth: 0,
    maxWidth: '100%',
  },
  panel: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    width: `${100 / columns}%`,
    height: `${100 / rows}%`,
  },
  hidden: {
    opacity: 0,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 320,
    gap: Spacing.four,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});
