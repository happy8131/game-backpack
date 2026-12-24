import { Pressable, StyleSheet, Text } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { TopBarColors } from '../ui/top-bar-colors';
import type { HeroKind } from './heroes';

const HERO_EMOJI: Record<HeroKind, string> = { bear: '🐻', squirrel: '🐿️' };

// 위 막대의 바꾸기 버튼 (19-3b, 2026-12-25 사용자 결정): 둘이 있을 때만 보이고, 누르면 앞 주인공과 짝을 바꾼다.
// 지금 앞에 있는 쪽 → 바꿀 쪽 그림
export function SwapButton({ input, hero }: { input: SharedValue<TouchInput>; hero: HeroKind }) {
  const { t } = useI18n();
  const partner: HeroKind = hero === 'bear' ? 'squirrel' : 'bear';
  const press = () => {
    input.modify((current) => {
      'worklet';
      current.swapPresses += 1;
      return current;
    });
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('jungle.swap')}
      onPressIn={press}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.label}>
        {HERO_EMOJI[hero]}⇄{HERO_EMOJI[partner]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: TopBarColors.button,
  },
  pressed: {
    opacity: 0.55,
  },
  label: {
    fontSize: 16,
    color: TopBarColors.text,
  },
});
