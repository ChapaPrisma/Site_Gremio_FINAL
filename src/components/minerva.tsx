import { Image } from 'expo-image';
import type { ImageStyle } from 'react-native';

// A Minerva do selo do Grêmio, em branco e com o fundo vazado, para ir sobre o azul da marca.
// Decorativa: o nome do Grêmio está sempre escrito perto dela. A web usa minerva.web.tsx.
export function Minerva({ size, style }: { size: number; style?: ImageStyle }) {
  return (
    <Image
      source={require('@/assets/images/minerva.svg')}
      style={[{ width: size, height: size }, style]}
      contentFit="contain"
      accessible={false}
    />
  );
}

// A Minerva recortada no canto da faixa do topo das páginas.
export function MinervaCrop({ large }: { large?: boolean }) {
  return large ? (
    <Minerva size={430} style={{ position: 'absolute', top: 120, right: -150 }} />
  ) : (
    <Minerva size={300} style={{ position: 'absolute', top: -20, right: -190 }} />
  );
}
