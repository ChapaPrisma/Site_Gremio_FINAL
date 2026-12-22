import * as Linking from 'expo-linking';
import { Share } from 'react-native';

// Compartilhar a "Minha grade" pelo próprio link (a grade vai no endereço, sem servidor). No
// celular, o link abre o app (esquema gremiopoli://) e vai pelo menu de compartilhar do sistema.
// A web usa share-link.web.ts.

export function timetableLink(param: string): string {
  return Linking.createURL('/guide/rooms', { queryParams: { grade: param } });
}

export type ShareResult = 'shared' | 'copied' | 'failed';

export async function shareLink(url: string): Promise<ShareResult> {
  try {
    await Share.share({ message: url });
    return 'shared';
  } catch {
    return 'failed';
  }
}
