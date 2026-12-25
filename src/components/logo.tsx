import { Image } from 'expo-image';
import { StyleSheet, type ImageStyle, type StyleProp } from 'react-native';

// Logo de um grupo, sobre branco: alguns são desenhos pretos sem fundo. Decorativo, porque o nome
// sempre está escrito ao lado.
export function Logo({ source, style }: { source: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={source} alt="" contentFit="contain" style={[styles.logo, style]} />;
}

const styles = StyleSheet.create({
  logo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ffffff',
  },
});
