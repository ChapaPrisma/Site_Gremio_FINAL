import type { ComponentRef } from 'react';
import { AccessibilityInfo, type ScrollView, type View } from 'react-native';

// Rola a tela até um item: no meio dela, ou no alto ("start"). A web usa scroll-to-view.web.ts.
export function scrollToView(
  scroll: ComponentRef<typeof ScrollView>,
  view: ComponentRef<typeof View>,
  block: 'center' | 'start' = 'center',
) {
  const content = scroll.getInnerViewRef();
  if (!content) return;
  const above = block === 'start' ? 16 : 120;
  view.measureLayout(content, (_x, y) => scroll.scrollTo({ y: Math.max(0, y - above) }));
}

// Leva o leitor de tela (e, na web, o teclado) para um item que acabou de mudar.
export function focusView(view: ComponentRef<typeof View>) {
  AccessibilityInfo.sendAccessibilityEvent(view, 'focus');
}
