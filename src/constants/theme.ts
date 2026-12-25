// Identidade visual do site e do app: cores, tipos, espaços. Toda cor, tamanho e fonte usada numa
// tela vem daqui (regra 5 do CLAUDE.md). O desenho está explicado em DESIGN.md, e a decisão, em
// docs/decisoes/0011-identidade-minerva.md.
//
// Na web, as cores viram variáveis de CSS (src/lib/theme-css.ts), e o navegador escolhe entre claro
// e escuro sozinho, sem piscar ao abrir. No app, src/hooks/use-theme.ts lê os valores direto.

import '@/global.css';
import '@/motion.css';
import '@/areas.css';

import { Platform } from 'react-native';

const light = {
  text: '#161c47',
  textSecondary: '#545c86',
  heading: '#222e84',
  link: '#222e84',
  background: '#ffffff',
  // Superfície de apoio: trilho da linha do tempo, campo de mapa, caixa de aviso.
  backgroundElement: '#eceffa',
  backgroundSelected: '#c9d0f0',
  // Contorno de botões, campos e o fio grosso que abre cada bloco.
  border: '#222e84',
  // Opção escolhida (dia, refeição, filtro).
  selected: '#222e84',
  onSelected: '#ffffff',
  // Botão principal e marca de "agora".
  accent: '#ffc72c',
  onAccent: '#222e84',
  // Cabeçalho, faixa da Minerva e rodapé.
  brand: '#222e84',
  onBrand: '#ffffff',
  onBrandSecondary: '#cdd4f7',
  danger: '#b3190f',
};

export type ThemeColor = keyof typeof light;
export type Palette = Record<ThemeColor, string>;

const dark: Palette = {
  text: '#eceefb',
  textSecondary: '#aeb6e0',
  heading: '#cdd4f7',
  link: '#cdd4f7',
  background: '#0d1136',
  backgroundElement: '#181e52',
  backgroundSelected: '#2e3a94',
  border: '#7f8be0',
  selected: '#ffc72c',
  onSelected: '#161c47',
  accent: '#ffc72c',
  onAccent: '#161c47',
  brand: '#1b2470',
  onBrand: '#ffffff',
  onBrandSecondary: '#cdd4f7',
  danger: '#ffa198',
};

export const Colors = { light, dark };

// Faixas da página. Cada uma troca só as cores que mudam em cima do seu fundo; os componentes de
// dentro continuam pedindo "text", "border" etc. e saem legíveis (src/components/section.tsx).
export const Tones = {
  ice: {
    light: { background: '#eceffa', backgroundElement: '#ffffff' },
    dark: { background: '#181e52', backgroundElement: '#0d1136' },
  },
  yellow: {
    light: {
      background: '#ffc72c',
      backgroundElement: '#ffffff',
      backgroundSelected: '#ffdf82',
      textSecondary: '#2b357f',
      accent: '#222e84',
      onAccent: '#ffffff',
    },
    dark: {
      background: '#232d7d',
      backgroundElement: '#181e52',
      textSecondary: '#cdd4f7',
      heading: '#ffc72c',
      border: '#a3adf0',
    },
  },
  brand: {
    light: {
      background: '#222e84',
      backgroundElement: '#2c3996',
      text: '#ffffff',
      textSecondary: '#cdd4f7',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#cdd4f7',
      selected: '#ffc72c',
      onSelected: '#222e84',
    },
    dark: {
      background: '#1b2470',
      backgroundElement: '#2c3996',
      text: '#ffffff',
      textSecondary: '#cdd4f7',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#cdd4f7',
    },
  },
  // Paredes das cenas (src/art/): a capa de cada página tem a cor da cena dela.
  sun: {
    light: { background: '#ffd96b', textSecondary: '#2b357f', backgroundSelected: '#ffffff' },
    dark: {
      background: '#2b3690',
      backgroundElement: '#1f286f',
      text: '#ffffff',
      textSecondary: '#dbe2ff',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#ffd96b',
    },
  },
  sky: {
    light: { background: '#a9d8f0', textSecondary: '#2b357f', backgroundSelected: '#ffffff' },
    dark: {
      background: '#1f4a78',
      backgroundElement: '#183a60',
      text: '#ffffff',
      textSecondary: '#cfe3fb',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#a9d8f0',
    },
  },
  peach: {
    light: { background: '#f6b79b', textSecondary: '#2b357f', backgroundSelected: '#ffffff' },
    dark: {
      background: '#7a3b2c',
      backgroundElement: '#5f2d22',
      text: '#ffffff',
      textSecondary: '#fbd9cb',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#f6b79b',
    },
  },
  mint: {
    light: { background: '#c3e4d1', textSecondary: '#2b357f', backgroundSelected: '#ffffff' },
    dark: {
      background: '#1f5a45',
      backgroundElement: '#184737',
      text: '#ffffff',
      textSecondary: '#cdebdb',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#9fd6b9',
    },
  },
  lilac: {
    light: { background: '#c4d1fb', textSecondary: '#2b357f', backgroundSelected: '#ffffff' },
    dark: {
      background: '#343f9a',
      backgroundElement: '#2a3380',
      text: '#ffffff',
      textSecondary: '#dbe2ff',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#b5c0f5',
    },
  },
  // Áreas com fundo cheio: Loja, Atlética e Ex-alunos.
  brick: {
    light: {
      background: '#b93c17',
      backgroundElement: '#9a3112',
      text: '#ffffff',
      textSecondary: '#ffe9e0',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#ffd0bf',
      selected: '#ffc72c',
      onSelected: '#222e84',
    },
    dark: {
      background: '#8f2e11',
      backgroundElement: '#9a3112',
      text: '#ffffff',
      textSecondary: '#ffe9e0',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#ffd0bf',
    },
  },
  green: {
    light: {
      background: '#22704a',
      backgroundElement: '#1a5a3b',
      text: '#ffffff',
      textSecondary: '#d9f2e5',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#9fd6b9',
      selected: '#ffc72c',
      onSelected: '#222e84',
    },
    dark: {
      background: '#1a583a',
      backgroundElement: '#1a5a3b',
      text: '#ffffff',
      textSecondary: '#d9f2e5',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#9fd6b9',
    },
  },
  night: {
    light: {
      background: '#141a4d',
      backgroundElement: '#222b70',
      text: '#ffffff',
      textSecondary: '#cdd4f7',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#a3adf0',
      selected: '#ffc72c',
      onSelected: '#222e84',
    },
    dark: {
      background: '#070a26',
      backgroundElement: '#222b70',
      text: '#ffffff',
      textSecondary: '#cdd4f7',
      heading: '#ffffff',
      link: '#ffffff',
      border: '#a3adf0',
    },
  },
} satisfies Record<string, { light: Partial<Palette>; dark: Partial<Palette> }>;

export type Tone = keyof typeof Tones;

// Archivo, em arquivos do próprio site (assets/fonts, licença OFL): nenhum pedido ao Google.
// Cada peso é uma família, porque o iOS e o Android escolhem a fonte pelo nome do arquivo. Por isso
// não se usa fontWeight junto: use a família do peso.
export const Fonts = {
  text: 'Archivo-Regular',
  semibold: 'Archivo-SemiBold',
  bold: 'Archivo-Bold',
  // Extranegrito e um pouco mais largo: títulos e números grandes.
  heading: 'Archivo-Heading',
  mono: Platform.select({ ios: 'ui-monospace', default: 'monospace' }),
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

// Largura do conteúdo na web, a de um texto confortável de ler, e a margem lateral mínima.
export const MaxContentWidth = 1200;
export const MaxTextWidth = 680;
export const PageMargin = 20;

// O menor alvo de toque: 44 pontos no iOS, 48 no Android.
export const TouchTarget = Platform.OS === 'android' ? 48 : 44;

// Quadrados do mapa de salas (src/components/rooms/free-rooms.tsx), iguais no claro e no escuro. A
// sala ocupada usa a superfície de apoio do tema.
export const RoomColors = {
  free: '#22704a',
  onFree: '#ffffff',
  short: '#ffc72c',
  onShort: '#161c47',
};

// Cores do mapa do campus (src/components/campus-map.tsx), no tema claro e no escuro.
export const MapColors = {
  light: {
    background: '#eceffa',
    campus: '#dbe8d3',
    water: '#a9cdf0',
    majorRoad: '#ffffff',
    street: '#ffffff',
    footpath: '#c2c8e2',
    building: '#ccd2e8',
    poliBuilding: '#5a69c4',
    sports: '#a5d8c5',
    court: '#6fb79c',
    track: '#e0a184',
    markerStroke: '#ffffff',
    label: '#161c47',
  },
  dark: {
    background: '#141a48',
    campus: '#1b2f3d',
    water: '#1d3f73',
    majorRoad: '#4a5494',
    street: '#363f7a',
    footpath: '#2b336a',
    building: '#303a78',
    poliBuilding: '#7f8be0',
    sports: '#1f5551',
    court: '#2f7468',
    track: '#8a5644',
    markerStroke: '#0d1136',
    label: '#ffffff',
  },
} as const;

// Cores que distinguem linhas no mapa (como as de ônibus), na ordem de uso. Legíveis nos dois temas.
export const LineColors = [
  '#D1495B',
  '#00798C',
  '#7B2CBF',
  '#C77D00',
  '#2E7D32',
  '#3C6EB4',
  '#8D6E63',
  '#AD1457',
  '#607D8B',
] as const;

// A bandeja de aço do Cardápio. Igual nos dois modos: é um objeto, não uma superfície do site.
export const TrayColors = {
  rim: '#dde2e8',
  rimGradient: 'linear-gradient(168deg, #f5f7f9, #c9d0d9 55%, #e5e9ee)',
  well: '#d3d9e0',
  wellGradient: 'linear-gradient(172deg, #aab3bf, #d3d9e0 45%, #e1e6eb)',
  text: '#161c47',
  juice: '#b93c17',
  onJuice: '#ffffff',
} as const;

// O Prédio da área do aluno (src/components/building.tsx). Igual nos dois modos, menos as paredes dos
// cômodos, que são faixas (Tones); o céu usa SceneColors.
export const BuildingColors = {
  ink: '#1c2560',
  paper: '#ffffff',
  slab: '#e3e8f5',
  shutter: '#a7b1cb',
  shutterEdge: '#6d789c',
  street: '#7d87a6',
  // Por cima de um cômodo com a luz apagada.
  dark: 'rgba(20, 26, 77, 0.74)',
} as const;

// O letreiro do ônibus no Início. Igual nos dois modos: letreiro é sempre aceso.
export const SignColors = {
  background: '#0b0e2a',
  text: '#ffc72c',
} as const;

// O campo de futebol de botão (página 404 e /guide/button-football), igual nos dois modos.
export const PitchColors = {
  grass: '#22704a',
  line: '#ffffff',
  button: '#ffc72c',
  buttonCenter: '#222e84',
  keeper: '#b93c17',
  ink: '#141a4d',
} as const;

// A maquete do campus (src/lib/campus-scene/). Igual nos dois modos: quem muda a luz é a hora
// escolhida, não o tema do aparelho. O 3D precisa do valor da cor, não da variável de CSS.
export const SceneColors = {
  skyDay: '#cfe3fb',
  skyWarm: '#ffc49a',
  skyNight: '#161d55',
  grass: '#a6d195',
  soil: '#6f9f70',
  footpath: '#c4e2b6',
  road: '#ffffff',
  water: '#5aa7e4',
  building: '#ffffff',
  window: '#dfe5f6',
  poli: '#ffc72c',
  poliWindow: '#f0b20f',
  selected: '#3f51c4',
  selectedWindow: '#8d9bee',
  restaurantOpen: '#e4572e',
  restaurantOpenWindow: '#ffb59e',
  restaurantClosed: '#a3abc8',
  restaurantClosedWindow: '#8b94b6',
  // O CEPEUSP: o terreno, as quadras, as pistas e os prédios dele.
  sports: '#5fcbaa',
  court: '#2f9478',
  track: '#d9774f',
  sportsBuilding: '#14806a',
  sportsWindow: '#5fcbaa',
  outline: '#1c2560',
  trees: ['#4f9a55', '#3f8a52', '#64ab60', '#76b768'],
  // O caminho a pé e o alfinete da saída.
  walk: '#3f51c4',
  // Contorno da faixa do trajeto.
  routeCasing: '#ffffff',
  busBody: '#ffffff',
  busWindow: '#1c2560',
  sticker: '#ffffff',
  glow: '#ffd98a',
  sun: '#fff8ea',
  sunWarm: '#ff9a4d',
  moon: '#8ea4ff',
  ambientDay: '#ffffff',
  ambientNight: '#6676d8',
  bounceDay: '#b9c4ee',
  bounceNight: '#20264f',
} as const;
