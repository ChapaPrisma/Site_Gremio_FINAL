import { Share } from 'react-native';

// Compartilhar a "Minha grade" pelo próprio link (a grade vai no endereço, sem servidor). No app, o
// link é o endereço público do site, e não o esquema gremiopoli://: quem recebe pode não ter o
// app, e o endereço da web abre em qualquer celular ou computador. Vai pelo menu de compartilhar
// do sistema. A web usa share-link.web.ts.

// Endereço público do site (README). Se o site mudar de domínio, mude aqui.
const webUrl = 'https://chapaprisma.github.io/Site_Gremio_FINAL';

export function timetableLink(param: string): string {
  return `${webUrl}/guide/rooms?grade=${encodeURIComponent(param)}`;
}

export type ShareResult = 'shared' | 'copied' | 'failed';

export const shareLink = (url: string) => shareText(url);

// Um texto pronto (a mensagem das Demandas), pelo mesmo menu.
export async function shareText(text: string): Promise<ShareResult> {
  try {
    await Share.share({ message: text });
    return 'shared';
  } catch {
    return 'failed';
  }
}
