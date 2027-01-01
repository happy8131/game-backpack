import { Image, StyleSheet, Text } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { TopBarColors } from '../ui/top-bar-colors';
import type { HeroKind } from './heroes';
import { JUNGLE_SPRITE_SOURCES } from './sprites';

// 바꾸기 버튼 (19-3b): 둘이 있을 때만 보이고, 누르면 앞 주인공과 짝을 바꾼다.
// 게임판 오른쪽 위에 겹친다 (2027-01-01: 위 막대 가운데 칸은 터치를 안 받아 눌리지 않았음).
// 제스처로 받아서 조이스틱을 민 채로도 눌린다
// 지금 앞에 있는 쪽 → 바꿀 쪽 그림
export function SwapButton({ input, hero }: { input: SharedValue<TouchInput>; hero: HeroKind }) {
  const { t } = useI18n();
  const partner: HeroKind = hero === 'bear' ? 'squirrel' : 'bear';
  const pressed = useSharedValue(false);
  const gesture = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      pressed.set(true);
      input.modify((current) => {
        'worklet';
        current.swapPresses += 1;
        return current;
      });
    },
    onFinalize: () => {
      pressed.set(false);
    },
  });
  const pressedStyle = useAnimatedStyle(() => ({ opacity: pressed.get() ? 0.55 : 1 }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View accessible accessibilityRole="button" accessibilityLabel={t('jungle.swap')} style={[styles.button, pressedStyle]}>
        <Image source={JUNGLE_SPRITE_SOURCES[`${hero}-idle`]} resizeMode="contain" style={styles.hero} />
        <Text style={styles.label}>⇄</Text>
        <Image source={JUNGLE_SPRITE_SOURCES[`${partner}-idle`]} resizeMode="contain" style={styles.hero} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    position: 'absolute',
    top: 8,
    right: 10,
    backgroundColor: TopBarColors.button,
  },
  hero: {
    width: 28,
    height: 32,
  },
  label: {
    fontSize: 18,
    color: TopBarColors.text,
  },
});
