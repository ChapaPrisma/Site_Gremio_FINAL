import { createElement } from 'react';
import { View } from 'react-native';

import { webClass } from '@/lib/web-class';

import { minervaUrl } from './minerva-file';

export function Minerva({ size }: { size: number }) {
  return createElement('img', {
    src: minervaUrl,
    alt: '',
    width: size,
    height: size,
    className: 'seal',
  });
}

// Como fundo recortado: nada passa da borda da tela, e o CSS escolhe o recorte por largura.
export function MinervaCrop({ large = false }: { large?: boolean }) {
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[
        webClass('minerva', large && 'minerva-large'),
        { backgroundImage: `url("${minervaUrl}")` },
      ]}
    />
  );
}
