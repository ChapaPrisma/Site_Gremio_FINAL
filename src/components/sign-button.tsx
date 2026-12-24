import { Pressable, StyleSheet } from 'react-native';

import { icon } from '@/art/icons';
import { SignColors, TouchTarget } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';

// Pausa e continua o letreiro (led-sign.tsx).
export function SignButton({ paused, onPress }: { paused: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={paused ? 'Continuar o letreiro' : 'Pausar o letreiro'}
      onPress={onPress}
      style={[styles.button, webClass('sign-button')]}>
      <Art svg={icon(paused ? 'play' : 'pause')} color={SignColors.text} style={styles.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TouchTarget + 12,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SignColors.background,
  },
  icon: {
    width: 24,
    height: 24,
  },
});
