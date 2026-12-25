// Lógica do mata-mata (src/components/knockout.tsx): monta o chaveamento e o refaz a partir das
// escolhas. Guardar só as escolhas deixa "voltar uma" ser tirar a última da lista.

// null: vaga vazia, quem está do outro lado passa direto. undefined: jogo que ainda não aconteceu.
export type Slot<T> = T | null | undefined;

export type Bracket<T> = {
  // Quem está em cada fase: a primeira tem todas as vagas, a última tem uma, a de quem vence.
  rounds: Slot<T>[][];
  // O jogo de agora. Sem ele, o mata-mata acabou.
  next: { round: number; game: number } | null;
  // Quem ainda não perdeu, na ordem do chaveamento.
  alive: T[];
};

export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// As vagas da primeira fase: a potência de dois que cabe todo mundo. Nunca há duas vazias no mesmo
// jogo, porque mais da metade das vagas está ocupada.
export function seed<T>(items: T[]): (T | null)[] {
  let games = 1;
  while (games * 2 < items.length) games *= 2;
  return Array.from({ length: games }, (_, game) => [
    items[game],
    items[games + game] ?? null,
  ]).flat();
}

// picks: quem venceu cada jogo, na ordem em que eles acontecem, uma fase por vez.
export function playBracket<T>(slots: (T | null)[], picks: T[]): Bracket<T> {
  const rounds: Slot<T>[][] = [slots];
  const out = new Set<T>();
  let next: Bracket<T>['next'] = null;
  let used = 0;
  for (let round = 0; rounds[round].length > 1; round++) {
    const winners: Slot<T>[] = [];
    for (let game = 0; game * 2 < rounds[round].length; game++) {
      const [a, b] = rounds[round].slice(game * 2, game * 2 + 2);
      if (a === undefined || b === undefined) winners.push(undefined);
      else if (b === null) winners.push(a);
      else if (used < picks.length) {
        const winner = picks[used++];
        winners.push(winner);
        out.add((winner === a ? b : a) as T);
      } else {
        next ??= { round, game };
        winners.push(undefined);
      }
    }
    rounds.push(winners);
  }
  return {
    rounds,
    next,
    alive: slots.filter(
      (item): item is NonNullable<typeof item> => item !== null && !out.has(item),
    ),
  };
}

const roundNames: Record<number, string> = {
  2: 'Final',
  4: 'Semifinal',
  8: 'Quartas de final',
  16: 'Oitavas de final',
  32: 'Dezesseis avos de final',
};
// size: quantas vagas a fase tem.
export const roundName = (size: number) => roundNames[size] ?? 'Primeira fase';
