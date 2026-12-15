import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

// 글자색과 카드색을 고정해 밝은/어두운 테마, 어떤 게임 배경 위에서도 잘 보이게 한다
const TEXT_COLOR = '#1b2333';

// 시작 전 안내 (액션 게임 공통): "화면을 눌러 시작"과 조작법. 터치는 그대로 캔버스로 통과시킨다.
export function StartHint({ title, controls }: { title: string; controls: string }) {
  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.overlay}>
      <View style={styles.card}>
        <ThemedText type="subtitle" style={[styles.title, { color: TEXT_COLOR }]}>
          {title}
        </ThemedText>
        <ThemedText type="small" style={[styles.controls, { color: TEXT_COLOR }]}>
          {controls}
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
