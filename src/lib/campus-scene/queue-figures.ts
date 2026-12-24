import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';

import { queuePerson } from '@/art/people';
import { SceneColors } from '@/constants/theme';

// As pessoas da fila do bandejão, os mesmos desenhos do Início, recortadas como adesivo.

const width = 180;
const height = 264;

/** A textura de uma pessoa. O desenho chega um instante depois; `onReady` avisa. */
export function queueFigure(index: number, onReady: () => void): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;

  const image = new Image(width, height);
  image.onload = () => {
    const outline = document.createElement('canvas');
    outline.width = width;
    outline.height = height;
    const silhouette = outline.getContext('2d');
    const context = canvas.getContext('2d');
    if (!silhouette || !context) return;
    silhouette.drawImage(image, 0, 0, width, height);
    silhouette.globalCompositeOperation = 'source-in';
    silhouette.fillStyle = SceneColors.sticker;
    silhouette.fillRect(0, 0, width, height);
    // A silhueta branca, deslocada em volta, vira a borda.
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      context.drawImage(outline, Math.cos(angle) * 6, Math.sin(angle) * 6);
    }
    context.drawImage(image, 0, 0, width, height);
    texture.needsUpdate = true;
    onReady();
  };
  // Sem width e height no próprio SVG, alguns navegadores não sabem o tamanho dele.
  const svg = queuePerson(index).replace('<svg ', `<svg width="${width}" height="${height}" `);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return texture;
}
