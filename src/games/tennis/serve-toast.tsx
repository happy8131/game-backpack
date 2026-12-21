import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

import { useI18n, type MessageKey } from '@/i18n';

import type { ServeQuality } from './world';

const TEXT_KEYS: Record<ServeQuality, MessageKey> = {
  perfect: 'tennis.serve.perfect',
  long: 'tennis.serve.long',
  low: 'tennis.serve.low',
  net: 'tennis.serve.net',
};
const COLORS: Record<ServeQuality, string> = { perfect: '#e3f24a', long: '#ffb86b', low: '#7fd3ff', net: '#ff8a8a' };

// 내 서브가 맞은 곳 글자 (내 선수 위에 잠깐 떴다 올라가며 사라진다). key를 바꿔 새로 띄운다. 터치를 막지 않음
export function ServeToastView({ quality }: { quality: ServeQuality }) {
  const { t } = useI18n();
  const rise = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    rise.set(withTiming(-24, { duration: 900 }));
    opacity.set(withSequence(withTiming(1, { duration: 100 }), withDelay(550, withTiming(0, { duration: 300 }))));
  }, [rise, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ translateY: rise.get() }] }));

  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, style]}>
      <Text style={[styles.text, { color: COLORS[quality] }]}>{t(TEXT_KEYS[quality])}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '22%',
    alignItems: 'center',
  },
  text: {
    fontSize: 20,
    fontWeight: '900',
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
