import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

import { fitViewport, type Size } from '../action/viewport';
import { TENNIS_WORLD_SIZE, UMPIRE } from './physics';

// 심판 말풍선 (2026-12-23): 심판 머리 위 오른쪽에 "아웃!", "폴트!", 점수 등을 잠깐 띄운다.
// 캔버스와 같은 맞추기 계산으로 심판 자리를 화면 좌표로 바꾼다. key를 바꿔 새로 띄운다. 터치를 막지 않음
export function UmpireBubble({ text }: { text: string }) {
  const [area, setArea] = useState<Size>({ width: 0, height: 0 });
  const scale = useSharedValue(0.4);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.set(withTiming(1, { duration: 180 }));
    opacity.set(withSequence(withTiming(1, { duration: 100 }), withDelay(900, withTiming(0, { duration: 300 }))));
  }, [scale, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ scale: scale.get() }] }));
  const viewport = fitViewport(TENNIS_WORLD_SIZE, area);
  // 말풍선 꼬리 끝: 심판 머리 오른쪽 위
  const tailX = viewport.offsetX + (UMPIRE.x + 6) * viewport.scale;
  const tailY = viewport.offsetY + (UMPIRE.footY - UMPIRE.height - 4) * viewport.scale;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setArea({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      {area.width > 0 && (
        <Animated.View style={[styles.bubbleWrap, { left: Math.max(4, tailX - 14), bottom: area.height - tailY }, style]}>
          <View style={styles.bubble}>
            <Text style={styles.text} numberOfLines={1}>
              {text}
            </Text>
          </View>
          <View style={styles.tail} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubbleWrap: {
    position: 'absolute',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#1d232c',
  },
  text: {
    fontSize: 17,
    fontWeight: '900',
    color: '#d12d6b',
  },
  // 아래쪽 꼬리 (네모를 45도 돌려 반만 보이게)
  tail: {
    width: 12,
    height: 12,
    marginTop: -7,
    marginLeft: 12,
    backgroundColor: '#ffffff',
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#1d232c',
    transform: [{ rotate: '45deg' }],
  },
});
