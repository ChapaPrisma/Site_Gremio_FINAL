// Imprimir a tela (a "Minha grade", em Salas e grade). Na web, print.web.ts abre a janela de
// impressão do navegador, que também salva em PDF. No celular ainda não há caminho: o app pode
// usar expo-print quando for preciso. Até lá, as telas escondem o botão quando canPrint é false.

export const canPrint = false;

export function printPage(): void {
  throw new Error('Imprimir ainda não existe no app.');
}
