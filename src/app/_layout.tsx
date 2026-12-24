import { FontDisplay, useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// No app, a tela de abertura espera a fonte. Na web, o texto aparece na hora com a fonte do sistema
// e troca quando a Archivo chega (o HTML já pede os arquivos).
if (Platform.OS !== 'web') SplashScreen.preventAutoHideAsync();

const font = (file: number) =>
  Platform.OS === 'web' ? { uri: file, display: FontDisplay.SWAP } : file;

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [loaded, error] = useFonts({
    'Archivo-Regular': font(require('@/assets/fonts/Archivo-Regular.ttf')),
    'Archivo-SemiBold': font(require('@/assets/fonts/Archivo-SemiBold.ttf')),
    'Archivo-Bold': font(require('@/assets/fonts/Archivo-Bold.ttf')),
    'Archivo-Heading': font(require('@/assets/fonts/Archivo-Heading.ttf')),
  });
  // Se a fonte falhar, o app abre com a do sistema.
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready && Platform.OS !== 'web') SplashScreen.hideAsync();
  }, [ready]);

  if (!ready && Platform.OS !== 'web') return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  // Na web, a cor de fundo é a variável de CSS do body.
  const background = Platform.OS === 'web' ? 'transparent' : Colors[scheme].background;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background } }}>
      <AppTabs />
    </ThemeProvider>
  );
}
