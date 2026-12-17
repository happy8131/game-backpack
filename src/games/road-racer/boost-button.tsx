import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';
import { MAX_BOOST_CANS } from './physics';

const BUTTON_SIZE = 72;
const EDGE = 16;

// 부스터 버튼: 도로 화면 오른쪽 아래에 반투명하게 겹쳐 둔다 (2026-12-17 사용자 요청, 화면을 넓게).
// 차는 도로 화면을 끌어서 옆으로 움직이고, 이 버튼은 따로 눌린다 (손가락이 달라 서로 끊지 않음).
// 누른 횟수를 shootPresses에 쌓아 두면 게임 반복이 캔 한 칸을 써서 부스터를 켠다 (boost.ts).
// 버튼 위에 모은 캔 칸(●○○)을 보여 주고, 캔이 없으면 흐리게 한다
export function BoostButton({ input, cans }: { input: SharedValue<TouchInput>; cans: number }) {
  const { t } = useI18n();

  const pressBoost = () => {
    'worklet';
    input.modify((current) => {
      'worklet';
      current.shootPresses += 1;
      return current;
    });
  };
  const nothing = () => {
    'worklet';
  };

  const slots = Array.from({ length: MAX_BOOST_CANS }, (_, index) => (index < cans ? '●' : '○')).join('');
  return (
    <View style={[styles.wrap, cans === 0 && styles.empty]} pointerEvents="box-none">
      <ThemedText type="smallBold" style={styles.gauge}>
        {slots}
      </ThemedText>
      <HoldButton
        label="🚀"
        accessibilityLabel={t('roadRacer.boostLabel', { count: cans })}
        onDown={pressBoost}
        onUp={nothing}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: EDGE,
    bottom: EDGE,
    alignItems: 'center',
    gap: 2,
  },
  empty: {
    opacity: 0.5,
  },
  gauge: {
    color: '#ffd43b',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
});
