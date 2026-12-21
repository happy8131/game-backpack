import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

// 한 점이 끝날 때 가운데에 뜨는 글자 (예: "아웃!" + "15 : 30"). key를 바꿔 새로 띄운다. 터치를 막지 않음
export function PointBanner({ title, detail, good }: { title: string; detail: string; good: boolean }) {
  const scale = useSharedValue(1.4);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.set(withTiming(1, { duration: 220 }));
    opacity.set(withSequence(withTiming(1, { duration: 120 }), withDelay(800, withTiming(0, { duration: 350 }))));
  }, [scale, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, style]}>
      <View style={[styles.card, { borderColor: good ? '#7ee2a8' : '#ff8a8a' }]}>
        <Text style={styles.title}>{title}</Text>
        {detail !== '' && <Text style={styles.detail}>{detail}</Text>}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '38%',
    alignItems: 'center',
  },
  card: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: 'rgba(15, 20, 30, 0.78)',
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '800',
    color: '#ffffff',
  },
  detail: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: '#dfe6f0',
  },
});
