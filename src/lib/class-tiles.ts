// O azulejo de cada turma: um curso e um ano dão sempre o mesmo desenho (classTile, em
// src/art/class-tiles.ts, que segue esta ordem). Nada é buscado nem guardado: não há dado de nenhuma pessoa aqui (docs/lgpd.md).

// center: o centro acadêmico, que dá as cores.
export const courses: { name: string; center: string }[] = [
  { name: 'Civil', center: 'CEC' },
  { name: 'Ambiental', center: 'CAEA' },
  { name: 'Elétrica', center: 'CEE' },
  { name: 'Computação', center: 'CEE' },
  { name: 'Mecânica', center: 'CAM' },
  { name: 'Mecatrônica', center: 'CAM' },
  { name: 'Naval', center: 'CEN' },
  { name: 'Produção', center: 'CAEP' },
  { name: 'Química', center: 'AEQ' },
  { name: 'Materiais, Metalúrgica e Nuclear', center: 'CMR' },
  { name: 'Minas e Petróleo', center: 'CMR' },
];

// O que cada parte do azulejo quer dizer.
export function readTile(course: number, year: number): string {
  const { name, center } = courses[course];
  const decade = Math.floor(year / 10) * 10;
  return `No miolo, o desenho de ${name}, nas cores do centrinho, o ${center}. Nos cantos, o final ${year % 10}; nos lados, a década de ${decade}.`;
}

// O Grêmio é de 1903; quem entra agora se forma em cinco anos.
export const firstYear = 1903;
export const lastYear = (now = new Date()) => now.getFullYear() + 5;

export function parseYear(text: string, now?: Date): number | null {
  const year = Number(text.trim());
  return /^\d{4}$/.test(text.trim()) && year >= firstYear && year <= lastYear(now) ? year : null;
}
