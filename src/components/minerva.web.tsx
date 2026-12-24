import { createElement } from 'react';
import { View } from 'react-native';

import { webClass } from '@/lib/web-class';

// Um arquivo só para o site inteiro (14 KB comprimido): o navegador guarda e não baixa de novo.
const file = require('@/assets/images/minerva.svg') as { uri: string } | string;
const url = typeof file === 'string' ? file : file.uri;

export function Minerva({ size }: { size: number }) {
  return createElement('img', { src: url, alt: '', width: size, height: size, className: 'seal' });
}

// Como fundo recortado: nada passa da borda da tela, e o CSS escolhe o recorte por largura.
export function MinervaCrop({ large = false }: { large?: boolean }) {
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[webClass('minerva', large && 'minerva-large'), { backgroundImage: `url("${url}")` }]}
    />
  );
}
