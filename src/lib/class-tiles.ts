// O azulejo de cada turma: um curso e um ano dão sempre o mesmo desenho (classTile, em
// src/art/tiles.ts). Nada é buscado nem guardado: não há dado de nenhuma pessoa aqui (docs/lgpd.md).

export const courses = [
  'Civil',
  'Ambiental',
  'Elétrica',
  'Computação',
  'Mecânica',
  'Mecatrônica',
  'Naval',
  'Produção',
  'Química',
  'Materiais, Metalúrgica e Nuclear',
  'Minas e Petróleo',
] as const;

// O Grêmio é de 1903; quem entra agora se forma em cinco anos.
export const firstYear = 1903;
export const lastYear = (now = new Date()) => now.getFullYear() + 5;

export function parseYear(text: string, now?: Date): number | null {
  const year = Number(text.trim());
  return /^\d{4}$/.test(text.trim()) && year >= firstYear && year <= lastYear(now) ? year : null;
}
