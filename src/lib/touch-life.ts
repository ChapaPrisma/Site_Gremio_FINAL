import { useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

// As cenas que se mexem quando passam pela tela: só na web (src/lib/touch-life.web.ts).
export function useTouchLife(): RefObject<ComponentRef<typeof View> | null> {
  return useRef<ComponentRef<typeof View>>(null);
}
