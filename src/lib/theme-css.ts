import { Colors, Tones, type Palette } from '@/constants/theme';

// As cores do tema como variáveis de CSS, gravadas no HTML de cada página (src/app/+html.tsx).
// Assim o navegador decide entre claro e escuro antes de desenhar, sem esperar o JavaScript.

const block = (selector: string, colors: Partial<Palette>) =>
  `${selector}{${Object.entries(colors)
    .map(([name, value]) => `--c-${name}:${value}`)
    .join(';')}}`;

// O bloco escuro é lido depois do claro. O que só a faixa clara troca (o botão da faixa amarela)
// volta aqui para a cor geral do escuro; sem isso, a cor clara continuaria valendo.
function darkTone({ light, dark }: { light: Partial<Palette>; dark: Partial<Palette> }) {
  const names = Object.keys(light) as (keyof Palette)[];
  return { ...Object.fromEntries(names.map((name) => [name, Colors.dark[name]])), ...dark };
}

const theme = (scheme: 'light' | 'dark') =>
  [
    block(':root', Colors[scheme]),
    ...Object.entries(Tones).map(([tone, colors]) =>
      block(`.tone-${tone}`, scheme === 'light' ? colors.light : darkTone(colors)),
    ),
  ].join('');

// Na impressão, sempre o tema claro: papel é branco.
export const themeCss = `:root{color-scheme:light dark}${theme('light')}@media screen and (prefers-color-scheme:dark){${theme('dark')}}`;
