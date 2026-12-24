import { createElement } from 'react';
import { View } from 'react-native';

import { webClass } from '@/lib/web-class';

import type { ArtProps } from './art';

// Na web o desenho entra direto como SVG: um azulejo não vira dezenas de componentes React.
export function Art({ svg, label, color, style }: ArtProps) {
  return (
    <View
      style={[webClass('art'), style]}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      pointerEvents="none">
      {createElement('div', {
        className: 'art-svg',
        style: { color },
        dangerouslySetInnerHTML: { __html: svg },
      })}
    </View>
  );
}
