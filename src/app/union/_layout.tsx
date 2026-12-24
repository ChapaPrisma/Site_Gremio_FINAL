import { Stack } from 'expo-router';

// A área do Grêmio é uma pilha dentro da aba: no celular, abrir uma página empilha a tela e o gesto
// de voltar funciona. Sem cabeçalho nativo: cada página mostra o próprio título e o link
// para a página de cima.
export default function UnionLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
