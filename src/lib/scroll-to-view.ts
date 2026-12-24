import type { ComponentRef } from 'react';
import type { ScrollView, View } from 'react-native';

// Rola a tela até um item. A web usa scroll-to-view.web.ts.
export function scrollToView(
  scroll: ComponentRef<typeof ScrollView>,
  view: ComponentRef<typeof View>,
) {
  const content = scroll.getInnerViewRef();
  if (!content) return;
  view.measureLayout(content, (_x, y) => scroll.scrollTo({ y: Math.max(0, y - 120) }));
}
