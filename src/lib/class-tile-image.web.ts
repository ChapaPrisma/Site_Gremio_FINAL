import { Colors, Fonts } from '@/constants/theme';

export const canSaveImage = true;

// Desenha o azulejo e o nome da turma numa imagem de 1080 por 1350 (o retrato do Instagram) e baixa.
// Tudo acontece no navegador: nada é enviado.
export async function saveTileImage(tile: string, title: string, subtitle: string) {
  const { brand, onBrand, accent } = Colors.light;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext('2d')!;
  context.fillStyle = brand;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const image = new Image();
  // Sem largura e altura, o Firefox não desenha um SVG no canvas.
  const sized = tile.replace('<svg ', '<svg width="1080" height="1080" ');
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
  await image.decode();
  context.drawImage(image, 0, 0, 1080, 1080);

  await document.fonts.ready;
  context.textBaseline = 'alphabetic';
  context.fillStyle = accent;
  context.font = `84px ${Fonts.heading}`;
  context.fillText(title, 60, 1210, 960);
  context.fillStyle = onBrand;
  context.font = `38px ${Fonts.semibold}`;
  context.fillText(subtitle, 60, 1278, 960);

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${title.toLowerCase().replaceAll(/[^\p{L}\d]+/gu, '-')}.png`;
  link.click();
  URL.revokeObjectURL(link.href);
}
