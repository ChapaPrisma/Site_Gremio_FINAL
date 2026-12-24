import type { TextStyle, ViewStyle } from 'react-native';

// Dá classes de CSS (src/global.css) a um componente na web, para o que o React Native não tem:
// media queries, :hover e grid. No app não faz nada, então o estilo que vale nos dois lugares
// continua no StyleSheet, e a classe só completa.
export function webClass(...names: (string | false)[]): ViewStyle & TextStyle {
  if (process.env.EXPO_OS !== 'web') return {};
  const classes: Record<string, unknown> = { $$css: true };
  for (const name of names) if (name) classes[name] = name;
  return classes as ViewStyle & TextStyle;
}
