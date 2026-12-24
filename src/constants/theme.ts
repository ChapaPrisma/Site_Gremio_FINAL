// Identidade visual do site e do app: cores, tipos, espaços. Toda cor, tamanho e fonte usada numa
// tela vem daqui (regra 5 do CLAUDE.md). O desenho está explicado em DESIGN.md, e a decisão, em
// docs/decisoes/0011-identidade-minerva.md.
//
// Na web, as cores viram variáveis de CSS (src/lib/theme-css.ts), e o navegador escolhe entre claro
// e escuro sozinho, sem piscar ao abrir. No app, src/hooks/use-theme.ts lê os valores direto.

import '@/global.css';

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

// O campo de futebol de botão (página 404 e /guide/button-football), igual nos dois modos.
export const PitchColors = {
  grass: '#22704a',
  line: '#ffffff',
  button: '#ffc72c',
  buttonCenter: '#222e84',
  keeper: '#b93c17',
  ink: '#141a4d',
} as const;
