import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n, type MessageKey } from '@/i18n';

// 팁 하나를 보여 주는 시간
const TIP_MS = 2600;

// 게임 방법 팁: 하나씩 돌아가며 서서히 바뀐다
export function LoadingTips({ tips, color }: { tips: readonly MessageKey[]; color: string }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (tips.length < 2) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % tips.length), TIP_MS);
    return () => clearInterval(timer);
  }, [tips.length]);

  if (tips.length === 0) return null;
  return (
    <View style={styles.box}>
      <ThemedText type="smallBold" style={[styles.label, { color }]}>
        {t('game.loadingTip')}
      </ThemedText>
      {/* key가 바뀌면 앞 팁은 사라지고 새 팁이 나타난다 */}
      <Animated.View key={index} entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)}>
        <ThemedText type="default" style={styles.tip}>
          {t(tips[index])}
        </ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    minHeight: 96,
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  label: {
    letterSpacing: 1,
  },
  tip: {
    color: '#ffffff',
    textAlign: 'center',
  },
});
