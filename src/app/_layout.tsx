import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { startFeedback } from '@/feedback';
import { I18nProvider, useI18n } from '@/i18n';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  // 효과음 미리 불러오기, 배경음의 앱 상태·설정 반영
  useEffect(() => startFeedback(), []);
  return (
    <I18nProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <RootStack />
      </ThemeProvider>
    </I18nProvider>
  );
}

// 헤더 문구를 번역하기 위해 I18nProvider 안쪽에서 그린다
function RootStack() {
  const { t } = useI18n();
  const backTitle = t('app.backTitle');
  return (
    <Stack>
      {/* 런처는 자체 헤더를 쓰므로 기본 헤더를 숨긴다. title은 뒤로 가기 버튼에 쓰인다 */}
      <Stack.Screen name="index" options={{ headerShown: false, title: backTitle }} />
      <Stack.Screen name="game/[id]" options={{ headerBackTitle: backTitle }} />
      <Stack.Screen
        name="settings"
        options={{ title: t('settings.title'), headerBackTitle: backTitle }}
      />
    </Stack>
  );
}
