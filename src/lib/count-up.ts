import { useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

// Contar do zero até o número é da web (count-up.web.ts). No app, ele já aparece pronto.
export function useCountUp(_selector: string): RefObject<ComponentRef<typeof View> | null> {
  return useRef<ComponentRef<typeof View>>(null);
}
