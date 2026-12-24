import { paint, person, shape, type cast } from './people';

// Quem segura as placas do que o Grêmio quer fazer. A placa é texto da página, em cima do cabo.
export const picket = (who: keyof typeof cast, flip = false) =>
  `<svg viewBox="0 0 160 150" preserveAspectRatio="xMidYMax meet">${
    shape('M76-10h8v132h-8Z', paint.wood) +
    person(who, flip ? 108 : 52, 148, { pose: 'wave', scale: 1.18, flip })
  }</svg>`;
