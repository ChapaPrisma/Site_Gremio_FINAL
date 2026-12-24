// Baixar o azulejo como imagem é da web (class-tile-image.web.ts). No app, o botão não aparece: o
// aparelho já faz a captura de tela, e salvar na galeria pediria uma permissão.
export const canSaveImage = false;

export async function saveTileImage(_tile: string, _title: string, _subtitle: string) {}
