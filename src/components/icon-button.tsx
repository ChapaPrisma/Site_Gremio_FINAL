import { Pressable, StyleSheet } from 'react-native';

import { icon, type IconName } from '@/art/icons';
import { TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';

// Botão só com desenho: setas do calendário e zoom do mapa. O nome vai em "label".
export function IconButton({
  name,
  label,
  disabled = false,
  onPress,
}: {
  name: IconName;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: theme.border, backgroundColor: theme.background },
        webClass('chip'),
        (pressed || disabled) && styles.dim,
      ]}>
      <Art svg={icon(name)} color={theme.link} style={styles.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TouchTarget,
    height: TouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  icon: {
    width: 22,
    height: 22,
  },
  dim: {
    opacity: 0.5,
  },
});
