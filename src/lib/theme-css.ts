import { Colors, Tones, type Palette } from '@/constants/theme';

// As cores do tema como variáveis de CSS, gravadas no HTML de cada página (src/app/+html.tsx).
// Assim o navegador decide entre claro e escuro antes de desenhar, sem esperar o JavaScript.

const block = (selector: string, colors: Partial<Palette>) =>
  `${selector}{${Object.entries(colors)
    .map(([name, value]) => `--c-${name}:${value}`)
    .join(';')}}`;

const theme = (scheme: 'light' | 'dark') =>
  [
    block(':root', Colors[scheme]),
    ...Object.entries(Tones).map(([tone, colors]) => block(`.tone-${tone}`, colors[scheme])),
  ].join('');

// Na impressão, sempre o tema claro: papel é branco.
export const themeCss = `:root{color-scheme:light dark}${theme('light')}@media screen and (prefers-color-scheme:dark){${theme('dark')}}`;
