import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { startFeedback } from '@/feedback';
import { lockPortrait } from '@/hooks/use-screen-orientation';
import { I18nProvider, useI18n } from '@/i18n';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  // 효과음 미리 불러오기, 배경음의 앱 상태·설정 반영
  useEffect(() => startFeedback(), []);
  // 앱 화면은 세로로 고정 (가로 게임 화면만 따로 돌린다)
  useEffect(() => lockPortrait(), []);
  return (
    // 액션 게임의 터치 조작(react-native-gesture-handler)은 앱 최상단에 이 뷰가 있어야 동작한다
    <GestureHandlerRootView style={styles.root}>
      <I18nProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <RootStack />
        </ThemeProvider>
      </I18nProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

// 헤더 문구를 번역하기 위해 I18nProvider 안쪽에서 그린다
function RootStack() {
  const { t } = useI18n();
  const backTitle = t('app.backTitle');
  return (
    <Stack>
      {/* 런처는 자체 헤더를 쓰므로 기본 헤더를 숨긴다. title은 뒤로 가기 버튼에 쓰인다 */}
      <Stack.Screen name="index" options={{ headerShown: false, title: backTitle }} />
      <Stack.Screen
        name="game/[id]"
        // 게임 화면은 전체화면 (2026-12-18): 머리말 대신 게임 화면 위 막대의 "나가기"로 돌아간다
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
