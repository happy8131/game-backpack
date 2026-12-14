import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { startFeedback } from '@/feedback';
import { useTheme } from '@/hooks/use-theme';
import { I18nProvider, useI18n } from '@/i18n';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  // 효과음 미리 불러오기, 배경음의 앱 상태·설정 반영
  useEffect(() => startFeedback(), []);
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
  const theme = useTheme();
  return (
    <Stack>
      {/* 런처는 자체 헤더를 쓰므로 기본 헤더를 숨긴다. title은 뒤로 가기 버튼에 쓰인다 */}
      <Stack.Screen name="index" options={{ headerShown: false, title: backTitle }} />
      <Stack.Screen
        name="game/[id]"
        options={{
          headerBackTitle: backTitle,
          // iOS 26부터 헤더가 기본으로 투명해져 화면 내용이 헤더 밑으로 들어간다.
          // 게임 화면은 상단(스테이지 탭 등)을 고정하므로 배경과 같은 색의 불투명 헤더로 둔다.
          headerStyle: { backgroundColor: theme.background },
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="settings"
        options={{ title: t('settings.title'), headerBackTitle: backTitle }}
      />
    </Stack>
  );
}
