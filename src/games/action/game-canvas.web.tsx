import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { GameCanvasProps } from './game-canvas';

// 웹용 대체 화면. Skia는 웹에서 별도 준비(CanvasKit)가 필요해 액션 게임은 앱에서만 지원한다.
// (웹은 개발 중 화면 확인용이라 앱 시작 구조를 바꾸지 않는다)
export function GameCanvas<World>(_props: GameCanvasProps<World>) {
  const { t } = useI18n();
  return (
    <View style={styles.container}>
      <ThemedText type="default" themeColor="textSecondary">
        {t('action.webUnsupported')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
});
