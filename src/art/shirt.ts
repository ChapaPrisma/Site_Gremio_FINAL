import { panelTile } from './tiles';

// A camiseta do "Monte a sua" da Loja: a peça de frente, com uma estampa de azulejo ou de tipo. Num
// quadrado de 400 por 400, para baixar como imagem.

export const shirtColors = {
  azul: '#222e84',
  noite: '#141a4d',
  amarelo: '#ffc72c',
  branco: '#fbfcff',
  tijolo: '#dd4f27',
  verde: '#2f8a57',
};
export type ShirtColor = keyof typeof shirtColors;

const ink = '#1c2560';
const body =
  'M142 62L70 96 32 188 88 212 108 172V352H292V172L312 212 368 188 330 96 258 62Q200 104 142 62Z';

export const prints = {
  painel: 'Painel de azulejos',
  azulejo: 'Um azulejo',
  faixa: 'Faixa no peito',
  numero: '1903',
  lisa: 'Sem estampa',
} as const;
export type Print = keyof typeof prints;

// "pattern" escolhe os azulejos; a cor do texto é a que se lê em cima da camiseta.
export function shirt(color: ShirtColor, print: Print, pattern: number): string {
  const inner = (index: number) => panelTile(index).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const at = (x: number, y: number, size: number, index: number) =>
    `<g transform="translate(${x} ${y}) scale(${size / 100})">${inner(index)}</g>`;
  const light = color === 'amarelo' || color === 'branco';
  let art = '';
  if (print === 'painel') {
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 7; x++) art += at(26 + x * 50, 56 + y * 50, 50, pattern + x * 2 + y * 3);
  } else if (print === 'azulejo') {
    art = at(148, 142, 104, pattern);
  } else if (print === 'faixa') {
    for (let x = 0; x < 5; x++) art += at(100 + x * 40, 168, 40, pattern + x);
  } else if (print === 'numero') {
    art = `<text x="200" y="232" text-anchor="middle" font-family="Archivo-Heading, Arial Black, sans-serif" font-size="74" letter-spacing="-3" fill="${light ? shirtColors.azul : shirtColors.amarelo}">1903</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><clipPath id="shirt"><path d="${body}"/></clipPath></defs><path d="${body}" fill="${shirtColors[color]}"/><g clip-path="url(#shirt)">${art}</g><path d="M108 172L100 128M292 172L300 128" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M142 62Q200 130 258 62" fill="none" stroke="${ink}" stroke-width="5"/><path d="${body}" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/></svg>`;
}
