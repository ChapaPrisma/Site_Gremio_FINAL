import type { Track } from '@/lib/tracks';

import { groupLogos } from './group-logos';

// A marca de cada trilha da Agenda. São os logos oficiais recortados no miolo, para se lerem com
// 14 px: o da Escola Politécnica vem de poli.usp.br e os dos centros acadêmicos, dos arquivos do
// Grêmio. A cor é a do fundo da marca e pinta os outros dias de um evento comprido.

type Mark = { color: string } & ({ image: number } | { svg: string });

const marks: Record<string, Mark> = {
  'poli-blue': { color: '#222e84', image: require('@/assets/images/marks/poli-blue.webp') },
  'poli-brick': { color: '#b93c17', image: require('@/assets/images/marks/poli-brick.webp') },
  'poli-green': { color: '#22704a', image: require('@/assets/images/marks/poli-green.webp') },
  'poli-yellow': { color: '#ffc72c', image: require('@/assets/images/marks/poli-yellow.webp') },
  gremio: { color: '#141a4d', image: require('@/assets/images/marks/gremio.webp') },
  aeq: { color: '#1f3063', image: require('@/assets/images/marks/aeq.webp') },
  caea: { color: '#701a7c', image: require('@/assets/images/marks/caea.webp') },
  caep: { color: '#5fae55', image: require('@/assets/images/marks/caep.webp') },
  cam: { color: '#8a0000', image: require('@/assets/images/marks/cam.webp') },
  cec: { color: '#ffe600', image: require('@/assets/images/marks/cec.webp') },
  cee: { color: '#3a4694', image: require('@/assets/images/marks/cee.webp') },
  cen: { color: '#14171c', image: require('@/assets/images/marks/cen.webp') },
  cmr: { color: '#ff8412', image: require('@/assets/images/marks/cmr.webp') },
  // [A PREENCHER: logo da Atlética] Enquanto ele não chega, um A nas cores dela.
  atletica: {
    color: '#ffc72c',
    svg: '<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#ffc72c"/><path d="M20 84L50 18L80 84M32 62H68" fill="none" stroke="#222e84" stroke-width="15"/></svg>',
  },
};

// Grupo sem logo: um azulejo liso com um ponto.
const plain: Mark = {
  color: '#a7cdf3',
  svg: '<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#a7cdf3"/><circle cx="50" cy="50" r="24" fill="#222e84"/></svg>',
};

export function markOf({ mark }: Pick<Track, 'mark'>): Mark {
  if (!mark.startsWith('group:')) return marks[mark] ?? plain;
  const image = groupLogos[mark.slice('group:'.length)];
  return image ? { color: plain.color, image } : plain;
}
