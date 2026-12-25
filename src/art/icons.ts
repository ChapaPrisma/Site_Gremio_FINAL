// Ícones de linha, num traço só. Os cinco primeiros são da barra do site: no app, ela usa os
// ícones do próprio sistema (src/components/app-tabs.tsx).
const paths = {
  home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z',
  menu: 'M3 5h18v14H3zM11 5v14M11 12h10',
  agenda: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  guide: 'M5 4h11l3 3v13H5zM9 10h6M9 14h6',
  union: 'M4 20h16M6 20V9M18 20V9M10 20V9M14 20V9M3 9h18L12 3z',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20 20',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4v16l13-8z',
  flip: 'M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  exam: 'M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h7',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  turnLeft: 'M4 10h10a5 5 0 0 1 0 10H9M8 6l-4 4 4 4',
  turnRight: 'M20 10H10a5 5 0 0 0 0 10h5M16 6l4 4-4 4',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 13l4.5 4.5L19 7',
};

export type IconName = keyof typeof paths;

export const icon = (name: IconName) =>
  `<svg viewBox="0 0 24 24"><path d="${paths[name]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
