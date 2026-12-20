import { Stack } from "expo-router";

// Os fujas são uma pilha dentro da aba, como o guia: abrir uma matéria empilha a tela e o
// gesto de voltar funciona. Cada tela mostra o próprio título e o link para a de cima.
export default function FujasLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
