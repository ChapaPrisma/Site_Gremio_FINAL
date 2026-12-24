import { View, type ViewProps } from 'react-native';

import type { Tone } from '@/constants/theme';
import { ToneContext } from '@/hooks/tone-context';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

// Um bloco com a cor de uma faixa (Tones, em src/constants/theme.ts): pinta o fundo, e o que está
// dentro usa as cores que combinam com ele. Para a faixa de ponta a ponta com título, use <Section>.
export function Toned({
  tone,
  classes = [],
  style,
  ...props
}: ViewProps & { tone: Tone; classes?: (string | false)[] }) {
  return (
    <ToneContext value={tone}>
      <Ground tone={tone} classes={classes} style={style} {...props} />
    </ToneContext>
  );
}

function Ground({
  tone,
  classes,
  style,
  ...props
}: ViewProps & { tone: Tone; classes: (string | false)[] }) {
  const theme = useTheme();
  return (
    <View
      style={[{ backgroundColor: theme.background }, style, webClass(`tone-${tone}`, ...classes)]}
      {...props}
    />
  );
}
