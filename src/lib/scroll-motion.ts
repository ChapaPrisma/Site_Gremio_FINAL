import { useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

import type { MotionSetup } from './scroll-motion.web';

// Movimento ligado à rolagem: só na web (src/lib/scroll-motion.web.ts). No app, nada se mexe e tudo
// já aparece no lugar.
export function useScrollMotion(_setup: MotionSetup): RefObject<ComponentRef<typeof View> | null> {
  return useRef<ComponentRef<typeof View>>(null);
}
