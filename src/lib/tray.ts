// O cardápio de uma refeição separado nas partes da bandeja. A USP publica uma lista de linhas, na
// ordem: arroz e feijão, prato, opção sem carne, guarnição, salada, sobremesa, pão e refresco.
// Não depende de banco nem de tela, para ser testado sem navegador (e2e/menu.spec.ts).

export type Tray = {
  rice: string;
  main: string;
  vegetarian: string;
  side: string;
  salad: string;
  dessert: string;
};

// A USP às vezes publica "Fechado" no lugar do prato, sem marcar a refeição como fechada.
export function isClosedMeal(items: string[], markedClosed: boolean): boolean {
  return (
    markedClosed || (items.length > 0 && items.every((item) => /^fechado\.?$/i.test(item.trim())))
  );
}

// null quando a lista não segue a ordem de sempre: a tela mostra então as linhas como vieram, em
// vez de arriscar trocar a salada pela sobremesa.
export function trayOf(items: string[]): Tray | null {
  const [rice, main, option, side, salad, dessert] = items;
  if (!dessert || !/^arroz/i.test(rice) || !/^op[çc][ãa]o:/i.test(option)) return null;
  return {
    rice: /preto/i.test(rice) ? 'Arroz e feijão-preto' : 'Arroz e feijão',
    main,
    vegetarian: option.replace(/^op[çc][ãa]o:\s*/i, ''),
    side,
    salad,
    dessert,
  };
}

// "PVT com milho" vira "ou PVT com milho"; "Lentilha à primavera", "ou lentilha à primavera".
export function orLabel(vegetarian: string): string {
  const keep = /^[A-ZÀ-Ý]{2}/.test(vegetarian);
  return `ou ${keep ? vegetarian : vegetarian[0].toLowerCase() + vegetarian.slice(1)}`;
}

// A USP marca o recado com asteriscos ("**Tragam suas canecas.**") e deixa linhas vazias.
export function plainNote(note: string | null | undefined): string | null {
  const lines = (note ?? '')
    .replaceAll('*', '')
    .split('\n')
    .map((line) => line.trim());
  return lines.filter(Boolean).join('\n') || null;
}

// O prato que resume a refeição.
export const mainDish = (items: string[]) => trayOf(items)?.main ?? items.join(' · ');
