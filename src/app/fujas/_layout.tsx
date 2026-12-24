import { Stack } from 'expo-router';

import NotFoundScreen from '../+not-found';
import { SHOW_FUJAS } from '@/constants/flags';

// Os fujas são uma pilha dentro da aba, como o guia: abrir uma matéria empilha a tela e o
// gesto de voltar funciona. Cada tela mostra o próprio título e o link para a de cima.
export default function FujasLayout() {
  if (!SHOW_FUJAS) return <NotFoundScreen />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
