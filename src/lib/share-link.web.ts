// Versão web de share-link.ts: o link é o endereço desta página com a grade em ?grade=. No
// celular, abre o menu de compartilhar do navegador; no computador, copia o link.

export function timetableLink(param: string): string {
  return `${window.location.origin}${window.location.pathname}?grade=${encodeURIComponent(param)}`;
}

export type ShareResult = 'shared' | 'copied' | 'failed';

export async function shareLink(url: string): Promise<ShareResult> {
  try {
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: 'Minha grade', url });
      return 'shared';
    }
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}

// Um texto pronto (a mensagem das Demandas): copia, para colar onde a pessoa quiser.
export async function shareText(text: string): Promise<ShareResult> {
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
