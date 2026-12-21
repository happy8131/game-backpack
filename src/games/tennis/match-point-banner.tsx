import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

// 매치 포인트 알림 (8강부터, 2026-12-21 사용자 요청): 서브 전 코트 위쪽에 금색 띠가 두근두근 뛴다.
// 내 매치 포인트면 금색, 상대 매치 포인트면 빨간 테두리. 터치를 막지 않음
export function MatchPointBanner({ title, detail, mine }: { title: string; detail: string; mine: boolean }) {
  const scale = useSharedValue(0.6);

  useEffect(() => {
    scale.set(withSequence(withTiming(1.12, { duration: 180 }), withRepeat(withSequence(withTiming(1, { duration: 320 }), withTiming(1.06, { duration: 320 })), -1)));
  }, [scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <Animated.View style={[styles.card, { borderColor: mine ? '#ffd23f' : '#ff6b6b' }, style]}>
        <Text style={[styles.title, { color: mine ? '#ffd23f' : '#ffb3b3' }]}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '22%',
    alignItems: 'center',
  },
  card: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 3,
    backgroundColor: 'rgba(15, 20, 30, 0.8)',
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '900',
    letterSpacing: 1,
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: '#dfe6f0',
  },
});
