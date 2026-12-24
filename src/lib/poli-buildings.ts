import type { LatLon } from './campus-map';

// Os prédios da Poli onde cada curso tem aula depois do Biênio, para a tela "Onde fica cada
// engenharia" (src/app/guide/buildings.tsx). Vão junto com o app, como o desenho do mapa: prédio
// não muda de lugar, e a tela abre sem internet.
//
// Tudo vem do site antigo (assets/js/dados/predios-poli.js), que tirou endereços e departamentos
// do Guia de Contatos da Poli (versão 2025.v8) e a posição de cada prédio do Google Maps. Os
// minutos a pé também são de lá: o site antigo os calculou pelas calçadas e caminhos do
// OpenStreetMap, saindo do Biênio, a 4,8 km/h no plano e mais devagar nas subidas (relevo do SRTM).
// A tela mostra um [A CONFERIR] até alguém confirmar.

export type PoliBuilding = {
  id: string;
  name: string;
  /** Cursos que têm aula no prédio, e os centros acadêmicos deles. */
  courses: string;
  address: string;
  departments: string[];
  position: LatLon;
  /** Minutos a pé desde o Biênio. */
  walkMinutes: number;
  /** Quanto se sobe do Biênio até o prédio, em metros, quando a subida pesa no caminho. */
  climbMeters?: number;
};

export const bienio = {
  name: 'Biênio',
  address: 'Av. Prof. Almeida Prado, travessa do Biênio, 128',
  position: [-23.5566899, -46.7326809] as LatLon,
};

// Na ordem do tempo a pé desde o Biênio.
export const poliBuildings: PoliBuilding[] = [
  {
    id: 'producao',
    name: 'Produção',
    courses: 'Produção (CAEP)',
    address: 'Av. Prof. Almeida Prado, travessa do Politécnico, 128',
    departments: ['PRO, Engenharia de Produção'],
    position: [-23.5567492, -46.7332957],
    walkMinutes: 1,
  },
  {
    id: 'civil',
    name: 'Civil e Ambiental',
    courses: 'Civil (CEC) e Ambiental (CAEA)',
    address: 'Av. Prof. Almeida Prado, travessa do Biênio, 83',
    departments: [
      'PCC, Construção Civil',
      'PEF, Estruturas e Geotécnica',
      'PHA, Hidráulica e Ambiental',
      'PTR, Transportes',
    ],
    position: [-23.5549195, -46.7319974],
    walkMinutes: 3,
  },
  {
    id: 'eletrica',
    name: 'Elétrica e Computação',
    courses: 'Elétrica, todas as ênfases, e Computação (CEE)',
    address: 'Av. Prof. Luciano Gualberto, travessa do Politécnico, 158',
    departments: [
      'PCS, Computação e Sistemas Digitais',
      'PEA, Energia e Automação Elétricas',
      'PSI, Sistemas Eletrônicos',
      'PTC, Telecomunicações e Controle',
    ],
    position: [-23.5577092, -46.7296751],
    walkMinutes: 5,
  },
  {
    id: 'mecanica',
    name: 'Mecânica, Mecatrônica e Naval',
    courses: 'Mecânica e Mecatrônica (CAM) e Naval (CEN)',
    address: 'Av. Prof. Mello Moraes, 2231',
    departments: [
      'PME, Mecânica',
      'PMR, Mecatrônica e Sistemas Mecânicos',
      'PNV, Naval e Oceânica',
    ],
    position: [-23.5539281, -46.7297517],
    walkMinutes: 6,
  },
  {
    id: 'minas',
    name: 'Minas e Petróleo',
    courses: 'Minas e Petróleo (CMR)',
    address: 'Av. Prof. Mello Moraes, 2373',
    departments: ['PMI, Minas e de Petróleo'],
    position: [-23.5531668, -46.7308068],
    walkMinutes: 6,
  },
  {
    id: 'metalurgica',
    name: 'Metalúrgica, Materiais e Nuclear',
    courses: 'Metalúrgica, Materiais e Nuclear (CMR). A Nuclear tem parte das aulas no IPEN',
    address: 'Av. Prof. Mello Moraes, 2463',
    departments: ['PMT, Metalúrgica e de Materiais, que abriga a Nuclear'],
    position: [-23.5524788, -46.7311379],
    walkMinutes: 7,
  },
  {
    id: 'quimica',
    name: 'Química',
    courses: 'Química (AEQ)',
    address: 'Av. Prof. Lineu Prestes, 580, Conjunto das Químicas, Bloco 18',
    departments: ['PQI, Engenharia Química'],
    position: [-23.5635273, -46.7265156],
    walkMinutes: 16,
    climbMeters: 30,
  },
];

/** "6 min a pé" ou "16 min a pé, com uns 30 m de subida". */
export function walkLabel(building: PoliBuilding): string {
  const climb = building.climbMeters ? `, com uns ${building.climbMeters} m de subida` : '';
  return `${building.walkMinutes} min a pé${climb}`;
}

/** O que os mapas enquadram para mostrar a Poli inteira. Fora das telas: a lista não muda. */
export const poliFrame = [bienio.position, ...poliBuildings.map((building) => building.position)];
