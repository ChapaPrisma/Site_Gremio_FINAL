// Salvar um arquivo gerado no aparelho (como o .ics da Agenda). Na web, save-file.web.ts
// baixa pelo navegador. No celular ainda não há caminho: o app não baixa arquivos como o
// navegador. Quando houver, as opções são gravar os eventos direto no calendário do aparelho
// (expo-calendar) ou entregar o arquivo pelo menu de compartilhar (expo-sharing com
// expo-file-system). Até lá, as telas escondem o botão quando canSaveFile é false.

export const canSaveFile = false;

export function saveFile(name: string, content: string, type: string): void {
  void name;
  void content;
  void type;
  throw new Error('Salvar arquivo ainda não existe no app.');
}
