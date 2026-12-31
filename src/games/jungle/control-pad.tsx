import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';
import { StickJoystick } from '../action/ui/stick-joystick';
import type { RideKind } from './ride-specs';

const BUTTON_SIZE = 64;
const STICK_SIZE = 112;
// 이만큼 옆으로 밀면 걷는다 (0~1)
const SIDE_ZONE = 0.24;

type ControlPadProps = { input: SharedValue<TouchInput>; carrying: boolean; ride: RideKind | null };

// 구르기 버튼 모양과 읽어 줄 말: 멧돼지를 타면 돌진, 캥거루·공작새를 타면 쉼(흐리게), 들고 있으면 던지기, 아니면 구르기
function rollButtonLook(carrying: boolean, ride: RideKind | null) {
  if (ride === 'boar') return { label: '🐗', key: 'jungle.charge', idle: false } as const;
  if (ride === 'kangaroo') return { label: '🦘', key: 'jungle.rideIdle', idle: true } as const;
  if (ride === 'peacock') return { label: '🦚', key: 'jungle.flap', idle: true } as const;
  if (carrying) return { label: '🥥', key: 'jungle.throw', idle: false } as const;
  return { label: '🌀', key: 'jungle.roll', idle: false } as const;
}

// 정글 모험 조작 (19-3a, 2026-12-25 사용자 결정): 왼쪽 상하좌우 조이스틱, 오른쪽 점프·구르기 버튼.
// 점프는 누르고 있는 동안 높이 뛴다 (jumpHeld, 날다람쥐는 떨어질 때 누르고 있으면 활강).
// 구르기 버튼은 코코넛 옆이면 집기, 들고 있으면 던지기, 멧돼지를 타면 돌진 (19-3b)
export function JungleControlPad({ input, carrying, ride }: ControlPadProps) {
  const look = rollButtonLook(carrying, ride);
  const { t } = useI18n();

  // 좌우로 걷고, 위아래로 기둥·줄을 오르내리거나 비밀의 방 문에 들어간다 (2026-12-31)
  const moveStick = (x: number, y: number) => {
    'worklet';
    // 위아래로 밀 때 살짝 기운 것은 좌우로 치지 않는다
    const sideways = Math.abs(x) > SIDE_ZONE && Math.abs(x) > Math.abs(y) * 0.5;
    input.modify((current) => {
      'worklet';
      current.left = sideways && x < 0;
      current.right = sideways && x > 0;
      current.stickY = y;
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
      <StickJoystick accessibilityLabel={t('jungle.move')} onMove={moveStick} style={styles.stick} />
      <View style={styles.group}>
        <HoldButton label="⤴" accessibilityLabel={t('jungle.jump')} onDown={pressJump} onUp={releaseJump} style={styles.button} />
        <HoldButton
          label={look.label}
          accessibilityLabel={t(look.key)}
          onDown={pressRoll}
          onUp={nothing}
          style={look.idle ? { ...styles.button, ...styles.idle } : styles.button}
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
  stick: {
    width: STICK_SIZE,
    height: STICK_SIZE,
  },
  group: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
  },
  idle: {
    opacity: 0.4,
  },
});
