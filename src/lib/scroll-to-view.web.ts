// Na web, uma View é o próprio elemento do DOM.
export function scrollToView(_scroll: unknown, view: unknown) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (view as HTMLElement).scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
}
