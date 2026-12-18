import { StyleSheet } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import type { TouchInput } from '../action/touch-input';
import { HoldButton } from '../action/ui/hold-button';

const BUTTON_SIZE = 64;

type SpecialButtonProps = {
  input: SharedValue<TouchInput>;
  // 게이지가 가득 찼으면 true (밝게 켜진다). 덜 찼을 때 눌러도 게임 쪽에서 무시한다
  ready: boolean;
};

// 필살기 버튼 (캔버스 오른쪽 아래에 겹쳐 둔다). 버튼마다 따로 제스처가 있어서
// 다른 손가락으로 비행기를 끄는 중에도 누를 수 있다. 누르면 input의 쏘기 횟수(shootPresses)를 올린다 (UI 스레드)
export function SpecialButton({ input, ready }: SpecialButtonProps) {
  const { t } = useI18n();
  const press = () => {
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
    <HoldButton
      label="💥"
      accessibilityLabel={t(ready ? 'skyShooter.specialReady' : 'skyShooter.specialCharging')}
      onDown={press}
      onUp={nothing}
      style={ready ? { ...styles.button, ...styles.ready } : { ...styles.button, ...styles.charging }}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: Spacing.three,
    bottom: Spacing.three,
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
  },
  ready: {
    backgroundColor: 'rgba(255, 210, 63, 0.85)',
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  charging: {
    opacity: 0.4,
  },
});
