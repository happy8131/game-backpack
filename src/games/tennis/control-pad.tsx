import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';
import { StickJoystick } from '../action/ui/stick-joystick';
import { TENNIS_UI_IMAGES } from './sprites';

// 테니스 조작 (2026-12-21 사용자 결정): 왼쪽 상하좌우 조이스틱으로 이동, 오른쪽 치기 버튼.
// 치기를 누르는 순간 조이스틱 방향이 공이 갈 방향이다. 상태를 input에 바로 적는다 (UI 스레드)
export function ControlPad({ input }: { input: SharedValue<TouchInput> }) {
  const { t } = useI18n();

  const move = (x: number, y: number) => {
    'worklet';
    input.modify((current) => {
      'worklet';
      current.stickX = x;
      current.stickY = y;
      return current;
    });
  };
  const pressHit = () => {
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

  return (
    <View style={styles.row}>
      <StickJoystick accessibilityLabel={t('tennis.move')} onMove={move} />
      <HoldButton label="🎾" icon={TENNIS_UI_IMAGES.racket} iconScale={0.85} accessibilityLabel={t('tennis.hit')} onDown={pressHit} onUp={nothing} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
  },
  button: {
    width: 84,
    height: 84,
  },
});
