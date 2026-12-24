import { box, disc, ink, paint, person, place, shape } from './people';

// As quatro portas do Início: quem está do outro lado diz para quem é a porta. A folha ("leaf") abre
// na web, em src/areas.css. O chão fica na base do desenho.

const cap = place(
  0,
  -98,
  shape('M-19-6L0-14 19-6 0 2Z', '#222e84') + shape('M14-5v13') + disc(14, 10, 2.6, paint.yellow),
);
const backpack = shape('M-13-64q-13 2-12 18l2 14h11Z', paint.red);
const papers = box(-6, -62, 24, 30, paint.white) + shape('M-1-54h14M-1-47h14M-1-40h8');

const people = {
  student: person('ana', 80, 196, { pose: 'wave', scale: 1.32, holding: '' }),
  newcomer: person('fabio', 80, 196, { pose: 'wave', scale: 1.32, holding: backpack }),
  graduate: person('bia', 80, 196, { pose: 'wave', scale: 1.32, holding: cap }),
  partner: person('caio', 80, 196, {
    pose: 'wave',
    scale: 1.32,
    holding: papers,
    shirt: paint.green,
  }),
};
export type DoorName = keyof typeof people;

export function door(name: DoorName, wall: string, leaf: string): string {
  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet">${
    box(14, 14, 132, 190, paint.lightWood) +
    box(26, 26, 108, 178, wall) +
    people[name] +
    `<g class="leaf">${
      shape('M134 26l52-14v202l-52-10Z', leaf) +
      shape('M145 42l30-7v60l-30 4Z', 'none') +
      shape('M145 116l30-3v62l-30-2Z', 'none') +
      `<circle cx="180" cy="110" r="4.5" fill="${paint.yellow}" stroke="${ink}" stroke-width="2.4"/>`
    }</g>`
  }</svg>`;
}
