import { useContext } from 'react';

import { Colors, Tones, type Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { ToneContext } from './tone-context';

// As cores do tema do aparelho (claro ou escuro), já ajustadas à faixa em que o componente está.
// A web usa use-theme.web.ts.
export function useTheme(): Palette {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const tone = useContext(ToneContext);

  return tone ? { ...Colors[scheme], ...Tones[tone][scheme] } : Colors[scheme];
}
