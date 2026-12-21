import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';
import { HorizontalJoystick } from '../action/ui/joystick';

const BUTTON_SIZE = 64;
// 점프 버튼 그림 (2026-12-21): 해달 점프 그림. 게임 속에서는 안 쓰고 버튼에만 쓴다
const JUMP_ICON = require('@/assets/images/games/bubble-otter/otter-jump.png');

// 버블 해달 조작 (2026-12-17 결정): 왼쪽 좌우 조이스틱, 오른쪽 점프·쏘기 버튼. 상태를 input에 바로 적는다 (UI 스레드)
// cannon: 물대포가 남아 있으면 쏘기 버튼 그림을 💦로 바꾼다
export function ControlPad({ input, cannon }: { input: SharedValue<TouchInput>; cannon: boolean }) {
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
  const pressShoot = () => {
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
      <HorizontalJoystick accessibilityLabel={t('bubbleOtter.move')} onDirection={setDirection} />
      <View style={styles.group}>
        <HoldButton
          label="⤴"
          icon={JUMP_ICON}
          iconScale={0.8}
          accessibilityLabel={t('bubbleOtter.jump')}
          onDown={pressJump}
          onUp={nothing}
          style={styles.button}
        />
        <HoldButton
          label={cannon ? '💦' : '🫧'}
          accessibilityLabel={t(cannon ? 'bubbleOtter.shootCannon' : 'bubbleOtter.shoot')}
          onDown={pressShoot}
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
