import { box, desk, disc, ink, paint, person, place, repeat, seated, shape, tube } from './people';
import { curtain, flat, group, line } from './scenes-areas';

// Cenas dos projetos do Grêmio: reforço, teatro e a visita ao laboratório. Mesma regra das outras
// (src/art/scenes.ts): o chão fica em y = 200 e a cena traz a cor da parede.

const chalk = '#8fc3a6';

// Aulas de reforço: quem já passou na matéria resolve o exercício no quadro.
function tutoring() {
  return (
    box(238, 22, 186, 104, paint.wood) +
    box(244, 28, 174, 92, '#2f7356') +
    line('M264 108V44M264 108h72', chalk, 2) +
    group('chalk', line('M268 104q26-86 60 0', paint.yellow, 4)) +
    line(
      'M362 46q-10-4-10 12v22q0 16-10 12M368 66l14 16M382 66l-14 16M390 80h14',
      paint.white,
      3.6,
    ) +
    line('M352 102h52', chalk, 3) +
    desk(44, 160) +
    seated('caio', 43, 162) +
    desk(134, 160) +
    seated('duda', 133, 162) +
    person('ana', 226, 200, { pose: 'point' })
  );
}

// SAPO e GTP: o rei e a rival no palco, as máscaras em cima e um quadro no cavalete.
function theatre() {
  const mask = (x: number, y: number, fill: string, mouth: string, order: number) =>
    group(
      'swing',
      place(
        x,
        y,
        line('M0-60V-20', ink, 2.4) +
          shape('M-19-20q19-9 38 0 3 32-19 42-22-10-19-42Z', fill) +
          flat('M-12-8q5-6 9 0-5 4-9 0ZM3-8q5-6 9 0-5 4-9 0Z', ink) +
          shape(mouth, ink),
      ),
      order,
    );
  const crown = shape('M-9-94l-2-14 7 6 5-9 5 9 7-6-2 14Z', paint.yellow);
  const sword = shape('M31-93l30-22 3 4-30 22Z', paint.white) + line('M33-101l8 12', ink, 4);
  return (
    flat('M230 0L104 182h252Z', '#ffe9a6', 0.55) +
    flat('M0 170h460v30H0Z', '#7c4722') +
    shape('M0 170h460') +
    mask(200, 44, paint.yellow, 'M-10 4q10 12 20 0-10 4-20 0Z', 0) +
    mask(256, 38, paint.white, 'M-9 11q9-11 18 0-9-4-18 0Z', 2) +
    person('bia', 158, 190, { pose: 'point', holding: sword }) +
    person('caio', 262, 190, { pose: 'wave', flip: true, shirt: paint.red, holding: crown }) +
    line('M318 190l16-84M366 190l-16-84M342 106v80', paint.wood, 5) +
    box(312, 98, 60, 52, paint.white) +
    flat('M316 138l16-18 12 12 10-9 14 15v8h-52Z', paint.green) +
    disc(356, 112, 5, paint.yellow) +
    curtain(0, 1) +
    curtain(460, -1)
  );
}

// Meninas na Poli: a visita ao laboratório.
function lab() {
  const flask = (x: number, color: string, order: number) =>
    place(
      x,
      130,
      shape('M-6-44h12v16l14 24q2 4-3 4h-34q-5 0-3-4l14-24Z', '#e9f6fd') +
        flat('M-11-16h22l7 13q1 2-2 2h-32q-3 0-2-2Z', color) +
        group('bubble', disc(0, -8, 3, paint.white), order),
    );
  return (
    box(24, 26, 116, 8, paint.wood) +
    repeat(4, (i) =>
      box(32 + i * 27, 26 - 18, 16, 18, [paint.red, paint.white, paint.yellow, paint.green][i], 3),
    ) +
    person('bia', 82, 190, { pose: 'wave', shirt: paint.white }) +
    person('duda', 172, 190, { pose: 'wave', shirt: paint.white }) +
    person('eva', 262, 190, { pose: 'wave', flip: true, shirt: paint.white }) +
    box(30, 130, 290, 10, paint.white) +
    box(38, 140, 274, 62, '#8e9bc4') +
    shape('M130 140v62M220 140v62') +
    flask(126, paint.yellow, 0) +
    flask(218, paint.red, 2) +
    place(
      298,
      130,
      tube('M8-8q18-14 0-34', paint.blue, 5) +
        shape('M-16-8h34v8h-34Z', '#222e84') +
        shape('M-12-48l12-6 14 28-12 6Z', paint.white),
    ) +
    person('ana', 382, 200, { pose: 'offer', flip: true, shirt: paint.white })
  );
}

export const projectScenes = {
  tutoring: { width: 440, wall: 'peach', draw: tutoring },
  theatre: { width: 460, wall: 'lilac', draw: theatre },
  lab: { width: 440, wall: 'sky', draw: lab },
} as const;
