import { box, disc, ink, paint, person, place, repeat, shape } from './people';
import { cloud, confetti, flat, group, line, tree } from './scenes-areas';

// Cenas das tradições, da recepção, do contato e dos idiomas. Mesma regra das outras
// (src/art/scenes.ts): o chão fica em y = 200 e a cena traz a cor da parede.

type Who = 'ana' | 'bia' | 'caio' | 'duda' | 'eva' | 'fabio';

// InterUSP: a arquibancada, com bandeira e bateria.
function stands() {
  const shirts = [paint.yellow, '#222e84', paint.yellow, paint.white];
  const row = (people: Who[], start: number, y: number, step: number, shift: number) =>
    people
      .map((who, i) =>
        person(who, start + i * step, y, {
          pose: (i + shift) % 3 === 1 ? 'idle' : 'wave',
          flip: (i + shift) % 2 === 1,
          shirt: shirts[(i + shift) % shirts.length],
        }),
      )
      .join('');
  const flag = (x: number, y: number, color: string, stripe: string, order: number) =>
    group(
      'sway',
      line(`M${x} ${y}V${y - 92}`, paint.wood, 5) +
        shape(`M${x + 2} ${y - 92}h74q-10 13 0 26t0 26h-74Z`, color) +
        flat(`M${x + 4} ${y - 73}h69v13h-70Z`, stripe),
      order,
    );
  const drum = (x: number) =>
    place(
      x,
      200,
      shape('M-24-40h48v30q-24 12-48 0Z', '#222e84') +
        `<ellipse cx="0" cy="-40" rx="24" ry="8" fill="${paint.white}" stroke="${ink}" stroke-width="2.4"/>` +
        line('M-22-27l11 20M0-26v23M22-27l-11 20', paint.yellow, 3),
    );
  return (
    flag(28, 116, paint.yellow, '#222e84', 0) +
    flag(352, 116, '#222e84', paint.yellow, 3) +
    row(['bia', 'caio', 'ana', 'eva', 'duda'], 76, 118, 74, 0) +
    box(6, 112, 448, 88, paint.lightWood) +
    row(['duda', 'fabio', 'bia', 'caio', 'eva', 'ana'], 44, 160, 74, 1) +
    box(6, 156, 448, 44, paint.wood) +
    drum(92) +
    person('ana', 156, 200, { pose: 'offer', shirt: paint.white, pants: '#222e84', flip: true }) +
    drum(302) +
    person('caio', 366, 200, { pose: 'offer', shirt: paint.white, pants: '#222e84', flip: true })
  );
}

// IntegraPoli: cabo de guerra. O time todo pende para trás, e a fita vai e volta.
function tug() {
  const lean = (who: Who, x: number, angle: number, shirt: string) =>
    `<g transform="rotate(${angle} ${x} 196)">${person(who, x, 196, { pose: 'offer', flip: angle > 0, shirt })}</g>`;
  return (
    cloud(60, 46, 0.9) +
    cloud(330, 38, 0.7, 1) +
    tree(18, 0.62) +
    tree(444, 0.7, '#64ab60') +
    flat('M0 188h460v12H0Z', paint.green) +
    shape('M0 188h460') +
    line('M230 188v12', paint.white, 5) +
    group(
      'tug',
      line('M52 138Q142 136 230 136T408 138', '#8a5a2c', 8) +
        line('M52 138Q142 136 230 136T408 138', '#e2b476', 4) +
        shape('M224 132h12v30l-6-7-6 7Z', paint.red) +
        lean('duda', 66, -15, paint.yellow) +
        lean('bia', 118, -13, paint.yellow) +
        lean('caio', 170, -11, paint.yellow) +
        lean('ana', 292, 11, paint.red) +
        lean('fabio', 344, 13, paint.red) +
        lean('eva', 396, 15, paint.red),
    )
  );
}

// Tradições: a estante de troféus, com alguém dando brilho.
function trophies() {
  const cup = (x: number, y: number, color: string, scale = 1) =>
    place(
      x,
      y,
      shape('M-16-50q-16 0-13 12 3 12 16 12M16-50q16 0 13 12-3 12-16 12', 'none') +
        shape('M-18-56h36q0 32-13 38v8h-10v-8q-13-6-13-38Z', color) +
        box(-14, -10, 28, 10, paint.wood),
      scale,
    );
  const star = (x: number, y: number, order: number) =>
    group('glint', flat(`M${x} ${y - 11}l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z`, paint.white), order);
  const medal = (x: number, y: number, color: string, order: number) =>
    group(
      'swing',
      shape(`M${x - 8} ${y}h16l-5 24h-6Z`, paint.red) + disc(x, y + 31, 9, color),
      order,
    );
  // A capivara do BichUSP.
  const capybara = place(
    196,
    102,
    shape(
      'M-28 0v-16q0-14 18-14h14q2-12 14-12 14 0 14 12v8q0 6-8 6h-4v16h-9v-9h-22v9Z',
      '#c9883f',
    ) +
      disc(20, -31, 1.6, ink) +
      shape('M10-41q-1-8 6-6', '#c9883f'),
  );
  return (
    box(24, 12, 244, 188, '#7c4722') +
    box(34, 22, 224, 80, '#9a5a2d') +
    box(34, 110, 224, 82, '#9a5a2d') +
    cup(76, 102, paint.yellow) +
    cup(134, 102, paint.metal, 0.78) +
    capybara +
    medal(62, 110, paint.yellow, 0) +
    medal(92, 110, paint.gray, 1) +
    cup(146, 192, paint.yellow, 1.2) +
    cup(218, 192, '#c9743b', 0.9) +
    star(90, 60, 0) +
    star(170, 138, 1) +
    star(224, 158, 2) +
    person('eva', 316, 200, {
      pose: 'offer',
      flip: true,
      shirt: '#222e84',
      holding: shape('M20-70l18-4 4 12-16 8Z', paint.yellow),
    })
  );
}

// Semana de Recepção: quem chega passa por baixo do arco de balões, com tinta no rosto.
function welcome() {
  const colors = [paint.yellow, paint.red, paint.blue, paint.white, paint.green];
  const arch = repeat(19, (i) => {
    const angle = Math.PI - (i * Math.PI) / 18;
    const x = 230 + Math.cos(angle) * 176;
    const y = 200 - Math.sin(angle) * 172;
    return group(
      'float',
      disc(Math.round(x), Math.round(y), 14 + (i % 3) * 2, colors[i % colors.length]),
      i % 6,
    );
  });
  const painted = (who: Who, x: number, color: string, flip = false) =>
    person(who, x, 200, {
      pose: 'wave',
      flip,
      // Dois riscos de tinta na bochecha.
      holding: flat('M-7-84l5 1v2.4l-5-1ZM-6-80l4 1v2.4l-4-1Z', color),
    });
  return (
    confetti(18, 460) +
    arch +
    painted('bia', 128, paint.blue) +
    painted('ana', 196, paint.white) +
    painted('caio', 264, paint.yellow, true) +
    painted('eva', 332, paint.red, true) +
    box(24, 162, 34, 38, '#222e84', 3) +
    shape('M33 162q0-16 8-16t8 16') +
    disc(41, 180, 8, paint.yellow)
  );
}

// Contato: a sede de porta aberta e a carta que cai na caixa.
function office() {
  return (
    cloud(300, 44, 0.8) +
    box(34, 54, 210, 146, '#fff3d6') +
    shape('M20 56L139 14 258 56Z', paint.red) +
    box(92, 66, 94, 22, '#222e84') +
    line('M104 77h22M134 77h40', paint.white, 5) +
    box(54, 108, 44, 40, paint.glass) +
    shape('M76 108v40M54 128h44') +
    box(186, 108, 40, 40, paint.glass) +
    shape('M206 108v40M186 128h40') +
    box(118, 104, 48, 96, '#ffe08a') +
    shape('M118 104l-26 10v90l26-4Z', paint.lightWood) +
    disc(98, 158, 2.6, ink) +
    person('duda', 146, 200, { pose: 'wave', scale: 0.86 }) +
    shape('M306 200v-58', 'none') +
    line('M306 200v-58', paint.metal, 6) +
    shape('M284 144v-22q0-18 22-18t22 18v22Z', paint.blue) +
    line('M294 122h24', ink, 5) +
    group(
      'letter',
      box(290, 76, 32, 22, paint.white) +
        shape('M290 76l16 13 16-13') +
        disc(306, 88, 3, paint.red),
    ) +
    person('fabio', 378, 200, { pose: 'offer', flip: true })
  );
}

// Idiomas: a mesma conversa em vários alfabetos.
function languages() {
  const balloon = (x: number, y: number, tail: number, color: string, glyph: string, i: number) =>
    group(
      'float',
      shape(
        `M${x - 30} ${y - 24}h60v44h${tail > 0 ? -18 : -40}l${tail * 10} 15v-15h${tail > 0 ? -42 : -20}Z`,
        color,
      ) + place(x, y - 2, glyph),
      i,
    );
  const stroke = (d: string, color = ink) => line(d, color, 4.4);
  return (
    balloon(76, 60, 1, paint.yellow, stroke('M-9 12L0-12 9 12M-6 5h12'), 0) +
    balloon(156, 34, -1, paint.white, stroke('M-8 12V-8L8 12V-8M-7-15q4-4 7-1t7-1'), 1) +
    balloon(
      238,
      58,
      1,
      paint.red,
      stroke('M8-7q-3-5-9-5-9 0-9 10t9 10q6 0 9-5M0 8q6 3 0 7', '#fff'),
      2,
    ) +
    balloon(
      320,
      34,
      -1,
      paint.blue,
      stroke('M-8 13V-4q0-9 8-9t7 7q0 5-6 6 9 1 9 7 0 7-10 7', '#fff'),
      3,
    ) +
    person('bia', 72, 200, { pose: 'wave' }) +
    person('ana', 164, 200, { pose: 'offer', shirt: paint.green }) +
    person('caio', 246, 200, { pose: 'offer', flip: true }) +
    person('eva', 334, 200, { pose: 'wave', flip: true, shirt: paint.yellow })
  );
}

export const traditionScenes = {
  stands: { width: 460, wall: 'lilac', draw: stands },
  tug: { width: 460, wall: 'mint', draw: tug },
  trophies: { width: 366, wall: 'sun', draw: trophies },
  welcome: { width: 460, wall: 'mint', draw: welcome },
  office: { width: 420, wall: 'sky', draw: office },
  languages: { width: 400, wall: 'mint', draw: languages },
} as const;
