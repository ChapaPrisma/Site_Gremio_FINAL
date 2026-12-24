/* eslint-disable @typescript-eslint/no-require-imports -- o Metro só empacota arquivos por require, e a regra ainda não conhece .woff2 */
import { FontDisplay } from 'expo-font';

// WOFF2 tem menos de um terço do tamanho do TTF. "swap": o texto aparece na hora com a fonte do
// sistema e troca quando a Archivo chega. Feitos dos TTF com fonttools (flavor = 'woff2').
const font = (uri: number) => ({ uri, display: FontDisplay.SWAP });

export const fontFiles = {
  'Archivo-Regular': font(require('@/assets/fonts/Archivo-Regular.woff2')),
  'Archivo-SemiBold': font(require('@/assets/fonts/Archivo-SemiBold.woff2')),
  'Archivo-Bold': font(require('@/assets/fonts/Archivo-Bold.woff2')),
  'Archivo-Heading': font(require('@/assets/fonts/Archivo-Heading.woff2')),
};
