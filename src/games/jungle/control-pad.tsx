import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';
import { HorizontalJoystick } from '../action/ui/joystick';

const BUTTON_SIZE = 64;

// 정글 모험 조작 (19-3a, 2026-12-25 사용자 결정): 왼쪽 ◀ ▶ 조이스틱, 오른쪽 점프·구르기 버튼.
// 점프는 누르고 있는 동안 높이 뛴다 (jumpHeld). 구르기 버튼은 코코넛 옆이면 집기, 들고 있으면 던지기 (carrying일 때 🥥 모양)
export function JungleControlPad({ input, carrying }: { input: SharedValue<TouchInput>; carrying: boolean }) {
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
      current.jumpHeld = true;
      return current;
    });
  };
  const releaseJump = () => {
    'worklet';
    input.modify((current) => {
      'worklet';
      current.jumpHeld = false;
      return current;
    });
  };
  const pressRoll = () => {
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
      <HorizontalJoystick accessibilityLabel={t('jungle.move')} onDirection={setDirection} />
      <View style={styles.group}>
        <HoldButton label="⤴" accessibilityLabel={t('jungle.jump')} onDown={pressJump} onUp={releaseJump} style={styles.button} />
        <HoldButton
          label={carrying ? '🥥' : '🌀'}
          accessibilityLabel={t(carrying ? 'jungle.throw' : 'jungle.roll')}
          onDown={pressRoll}
          onUp={nothing}
          style={styles.button}
        />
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
