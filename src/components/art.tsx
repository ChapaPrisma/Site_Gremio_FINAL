import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

export type ArtProps = {
  // O <svg> inteiro, gerado pelos desenhos de src/art/. Nunca texto de usuário ou do banco.
  svg: string;
  // O que o desenho mostra. Sem isso ele é decorativo e o leitor de tela o ignora.
  label?: string;
  // Cor do que o desenho pinta com currentColor (os ícones).
  color?: string;
  style?: StyleProp<ViewStyle>;
};

// Mostra um desenho de src/art/ (azulejo, personagem, comida, ícone). A web usa art.web.tsx.
export function Art({ svg, label, color, style }: ArtProps) {
  return (
    <View
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      pointerEvents="none">
      <SvgXml xml={svg} color={color} style={StyleSheet.absoluteFill} width="100%" height="100%" />
    </View>
  );
}
