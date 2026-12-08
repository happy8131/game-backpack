import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack>
        {/* 런처는 자체 헤더를 쓰므로 기본 헤더를 숨긴다 */}
        <Stack.Screen name="index" options={{ headerShown: false, title: '백팩' }} />
        <Stack.Screen name="game/[id]" options={{ headerBackTitle: '백팩' }} />
      </Stack>
    </ThemeProvider>
  );
}
