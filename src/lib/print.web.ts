// Versão web de print.ts: a janela de impressão do navegador, que também salva em PDF. O estilo
// de impressão (sem a navegação, com a página inteira) está em src/global.css.

export const canPrint = true;

export function printPage(): void {
  window.print();
}
