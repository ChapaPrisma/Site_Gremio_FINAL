import { Colors, type Palette } from '@/constants/theme';

// Na web, as cores são variáveis de CSS (src/lib/theme-css.ts): o navegador resolve o tema e a
// faixa. Quem precisa do valor em si, como a cena em 3D, lê Colors com useColorScheme.
const variables = Object.fromEntries(
  Object.keys(Colors.light).map((name) => [name, `var(--c-${name})`]),
) as Palette;

export function useTheme(): Palette {
  return variables;
}
