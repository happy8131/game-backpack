import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';
import { HorizontalJoystick } from '../action/ui/joystick';

const BUTTON_SIZE = 64;

// 러너 조작 (2026-12-19 러너 개편 2): 왼쪽 ◀ ▶ 조이스틱(누르고 있는 동안 걷기), 오른쪽 점프·물풍선 던지기 버튼. 상태를 input에 바로 적는다 (UI 스레드)
export function RunnerControlPad({ input }: { input: SharedValue<TouchInput> }) {
  const { t } = useI18n();

  const setDirection = (direction: -1 | 0 | 1) => {
    'worklet';
    input.modify((current) => {
      'worklet';
      current.left = direction < 0;
      current.right = direction > 0;
      return current;
    });
  };
  const pressJump = () => {
    'worklet';
    input.modify((current) => {
      'worklet';
      current.jumpPresses += 1;
      return current;
    });
  };
  const pressThrow = () => {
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
      <HorizontalJoystick accessibilityLabel={t('runner.move')} onDirection={setDirection} />
      <View style={styles.group}>
        <HoldButton label="⤴" accessibilityLabel={t('runner.jump')} onDown={pressJump} onUp={nothing} style={styles.button} />
        <HoldButton label="🌰" accessibilityLabel={t('runner.throw')} onDown={pressThrow} onUp={nothing} style={styles.button} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.two,
  },
  group: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
  },
});
