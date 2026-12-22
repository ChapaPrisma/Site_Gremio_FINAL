/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

// Cores do mapa do campus (src/components/campus-map.tsx), no tema claro e no escuro.
export const MapColors = {
  light: {
    background: '#F0F0F3',
    campus: '#E3EBDD',
    water: '#B9D3E8',
    majorRoad: '#FFFFFF',
    street: '#FFFFFF',
    footpath: '#C9CBD1',
    building: '#D3D4DA',
    poliBuilding: '#8E9BB5',
    markerStroke: '#FFFFFF',
    label: '#000000',
  },
  dark: {
    background: '#18191B',
    campus: '#1F2620',
    water: '#1C3347',
    majorRoad: '#4A4D52',
    street: '#3A3D42',
    footpath: '#2E3135',
    building: '#34373C',
    poliBuilding: '#5B6A86',
    markerStroke: '#000000',
    label: '#FFFFFF',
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
