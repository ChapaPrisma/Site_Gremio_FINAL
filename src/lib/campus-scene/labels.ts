// Onde cada etiqueta da maquete aparece, sem uma cobrir a outra. Só contas: quem desenha é
// src/components/campus-scene.web.tsx.

export type LabelBox = {
  id: string;
  // O ponto da maquete a que a etiqueta se refere, em pixels da tela.
  x: number;
  y: number;
  width: number;
  height: number;
  // Quem tem número maior escolhe o lugar primeiro.
  priority: number;
};

export type PlacedLabel = {
  id: string;
  left: number;
  top: number;
  // Comprimento da haste, da etiqueta até o ponto.
  stem: number;
};

export type Rect = { left: number; top: number; right: number; bottom: number };

const gap = 4;
const edge = 6;
const shortStem = 12;
// Quantas meias alturas uma etiqueta sobe à procura de lugar antes de desistir.
const maxSteps = 4;

const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right + gap &&
  a.right > b.left - gap &&
  a.top < b.bottom + gap &&
  a.bottom > b.top - gap;

/**
 * Põe cada etiqueta acima do seu ponto; se o lugar está ocupado, sobe e a haste cresce. A que não
 * achar lugar fica de fora (o nome dela continua na lista da página). Haste também não passa por cima de
 * etiqueta. `reserved` são áreas que
 * ninguém pode cobrir, como os botões.
 */
export function placeLabels(
  labels: readonly LabelBox[],
  width: number,
  height: number,
  reserved: readonly Rect[] = [],
): PlacedLabel[] {
  const taken = [...reserved];
  const stems: Rect[] = [];
  const placed: PlacedLabel[] = [];
  // Na mesma prioridade, quem está mais perto (mais embaixo na tela) fica junto do seu ponto.
  const order = [...labels].sort((a, b) => b.priority - a.priority || b.y - a.y);
  for (const label of order) {
    if (label.x < 0 || label.x > width || label.y < 0 || label.y > height) continue;
    const left = Math.min(Math.max(label.x - label.width / 2, edge), width - label.width - edge);
    for (let step = 0; step < maxSteps; step++) {
      const stem = shortStem + step * (label.height / 2 + gap);
      const top = label.y - stem - label.height;
      const box = { left, top, right: left + label.width, bottom: top + label.height };
      if (top < edge) break;
      const line = { left: label.x - 1, right: label.x + 1, top: box.bottom, bottom: label.y };
      const blocked =
        [...taken, ...stems].some((other) => overlaps(box, other)) ||
        taken.some((other) => overlaps(line, other));
      if (blocked) continue;
      taken.push(box);
      stems.push(line);
      placed.push({ id: label.id, left, top, stem });
      break;
    }
  }
  return placed;
}
