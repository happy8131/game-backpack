import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { BossKind } from './boss-specs';

// 보스 예고 (2026-12-20 사용자 요청 "예고 없이 나타나 닿아 죽는다"):
// - 'near': 보스 방 앞에서 배경이 어두워질 때 화면 위에 빨간 경고
// - 보스 종류: 보스가 걸어 들어온 뒤 한마디 하는 말풍선 (이 동안 사람·보스 모두 멈춤)
// 터치는 그대로 아래로 통과시킨다
export function BossBanner({ banner }: { banner: 'near' | BossKind | null }) {
  const { t } = useI18n();
  if (banner === null) return null;
  if (banner === 'near') {
    return (
      <Animated.View key="near" entering={FadeIn} exiting={FadeOut} style={styles.top}>
        <View style={styles.warning}>
          <ThemedText type="smallBold" style={styles.warningText}>
            {t('runner.bossNear')}
          </ThemedText>
        </View>
      </Animated.View>
    );
  }
  return (
    <Animated.View key={banner} entering={ZoomIn} exiting={FadeOut} style={styles.top}>
      <View style={styles.bubble}>
        <ThemedText type="smallBold" style={styles.name}>
          {t(`runner.bossName.${banner}`)}
        </ThemedText>
        <ThemedText type="default" style={styles.line}>
          {t(`runner.bossLine.${banner}`)}
        </ThemedText>
      </View>
      {/* 말풍선 꼬리: 오른쪽 아래(보스 쪽)를 가리킨다 */}
      <View style={styles.tail} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: '22%',
    left: Spacing.four,
    right: Spacing.four,
    alignItems: 'center',
    pointerEvents: 'none',
  },
  warning: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
    backgroundColor: 'rgba(200, 30, 40, 0.9)',
  },
  warningText: {
    color: '#ffffff',
    textAlign: 'center',
  },
  bubble: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.four,
    borderWidth: 3,
    borderColor: '#f2b705',
    backgroundColor: '#fff8e6',
  },
  name: {
    color: '#c0392b',
  },
  line: {
    color: '#1b2333',
    textAlign: 'center',
  },
  tail: {
    alignSelf: 'flex-end',
    marginRight: '22%',
    marginTop: -3,
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 16,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#f2b705',
  },
});
