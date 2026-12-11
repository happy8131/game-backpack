import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { CardSymbol } from './deck';

const FLIP_DURATION_MS = 250;
const CARD_BACK_COLOR = '#3c87f7';
const MATCHED_BORDER_COLOR = '#30a46c';

type CardViewProps = {
  symbol: CardSymbol;
  faceUp: boolean;
  matched: boolean;
  symbolSize: number;
  disabled: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

// 카드 한 장: 뒤집기(세로축 회전), 짝을 찾으면 살짝 튀어 오르기
export function CardView({
  symbol,
  faceUp,
  matched,
  symbolSize,
  disabled,
  accessibilityLabel,
  onPress,
}: CardViewProps) {
  const theme = useTheme();
  // 0: 뒷면, 1: 앞면
  const flip = useSharedValue(faceUp ? 1 : 0);
  const scale = useSharedValue(1);

  useEffect(() => {
    flip.set(withTiming(faceUp ? 1 : 0, { duration: FLIP_DURATION_MS }));
  }, [faceUp, flip]);

  useEffect(() => {
    if (!matched) return;
    // 뒤집기가 끝난 뒤 튀어 오른다
    scale.set(withSequence(withTiming(1, { duration: FLIP_DURATION_MS }), withTiming(1.12, { duration: 120 }), withSpring(1)));
  }, [matched, scale]);

  const frontStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { rotateY: `${interpolate(flip.get(), [0, 1], [180, 360])}deg` },
      { scale: scale.get() },
    ],
  }));
  const backStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { rotateY: `${interpolate(flip.get(), [0, 1], [0, 180])}deg` },
      { scale: scale.get() },
    ],
  }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || faceUp}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.wrapper}>
      <Animated.View style={[styles.face, styles.back, backStyle]}>
        <ThemedText style={[styles.backMark, { fontSize: symbolSize * 0.6, lineHeight: symbolSize }]}>?</ThemedText>
      </Animated.View>
      <Animated.View
        style={[
          styles.face,
          { backgroundColor: theme.backgroundElement },
          matched && styles.matched,
          frontStyle,
        ]}>
        <ThemedText style={{ fontSize: symbolSize, lineHeight: symbolSize * 1.25 }}>{symbol}</ThemedText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  face: {
    ...StyleSheet.absoluteFill,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  back: {
    backgroundColor: CARD_BACK_COLOR,
  },
  backMark: {
    color: '#ffffff',
    fontWeight: 800,
    opacity: 0.6,
  },
  matched: {
    borderWidth: 2,
    borderColor: MATCHED_BORDER_COLOR,
  },
});
