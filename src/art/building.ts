import { box, person, shape, type cast } from './people';

// O balcão de um bandejão no Prédio (src/components/building.tsx): quem serve, a cuba e o balcão. O
// prato do dia vai por cima, pelo componente; o chão fica na base do desenho.
export const counter = (who: keyof typeof cast, serving: boolean) =>
  `<svg viewBox="0 0 260 124" preserveAspectRatio="xMidYMax meet">${
    (serving
      ? person(who, 192, 118, {
          pose: 'offer',
          hair: 'cook',
          shirt: '#fff',
          flip: true,
          scale: 1.02,
        })
      : '') +
    box(14, 84, 232, 9, '#fff') +
    box(22, 93, 216, 34, '#8d9ac0') +
    shape('M76 93v34M130 93v34M184 93v34') +
    shape('M26 68h138l-8 16H34Z', '#c8d0de')
  }</svg>`;
