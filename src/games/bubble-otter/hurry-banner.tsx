import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

// 물살 경고 띠: 판 가운데에 2초 동안 보였다 사라진다 (터치를 막지 않음)
export function HurryBanner() {
  const { t } = useI18n();
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.set(withSequence(withTiming(1, { duration: 200 }), withDelay(1800, withTiming(0, { duration: 400 }))));
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View pointerEvents="none" style={[styles.band, style]}>
      <ThemedText type="subtitle" style={styles.text}>
        {t('bubbleOtter.hurry')}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '40%',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    backgroundColor: 'rgba(20, 90, 160, 0.6)',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#7cd3ff',
  },
  text: {
    color: '#ffffff',
    textAlign: 'center',
  },
});
