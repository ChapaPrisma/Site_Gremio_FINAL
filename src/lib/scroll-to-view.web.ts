// Na web, uma View é o próprio elemento do DOM.
export function scrollToView(
  _scroll: unknown,
  view: unknown,
  block: 'center' | 'start' = 'center',
) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (view as HTMLElement).scrollIntoView({ block, behavior: calm ? 'auto' : 'smooth' });
}

export function focusView(view: unknown) {
  (view as HTMLElement).focus({ preventScroll: true });
}
