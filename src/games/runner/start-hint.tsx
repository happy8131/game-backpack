import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

// 글자색을 고정해 밝은/어두운 테마 모두에서 하늘 배경 위에 잘 보이게 한다
const TEXT_COLOR = '#1b2333';

// 시작 전 안내: "화면을 눌러 시작"과 조작법. 터치는 그대로 캔버스로 통과시킨다.
export function StartHint() {
  const { t } = useI18n();
  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.overlay}>
      <View style={styles.card}>
        <ThemedText type="subtitle" style={[styles.title, { color: TEXT_COLOR }]}>
          {t('runner.tapToStart')}
        </ThemedText>
        <ThemedText type="small" style={[styles.controls, { color: TEXT_COLOR }]}>
          {t('runner.controls')}
        </ThemedText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    pointerEvents: 'none',
  },
  card: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.four,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  title: {
    textAlign: 'center',
  },
  controls: {
    textAlign: 'center',
  },
});
