import type { StyleProp, TextStyle } from 'react-native';

import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';

// Texto que troca com um giro de placar (só na web, e só quando muda: a chave recomeça a animação
// de global.css). Quem pediu menos movimento vê a troca direta.
export function FlipText({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  return (
    <ThemedText key={children} type="title" style={[style, webClass('flip')]}>
      {children}
    </ThemedText>
  );
}
