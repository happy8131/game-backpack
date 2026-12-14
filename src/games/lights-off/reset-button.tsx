import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type ResetButtonProps = {
  // 아직 안 눌렀으면 되돌릴 것이 없어 흐리게 둔다
  canReset: boolean;
  onReset: () => void;
};

// 판 아래 "처음부터" 버튼 (같은 문제를 처음 배치로 되돌림)
export function ResetButton({ canReset, onReset }: ResetButtonProps) {
  const theme = useTheme();
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onReset}
      disabled={!canReset}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canReset }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.backgroundElement },
        !canReset && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <ThemedText type="smallBold">{`↺ ${t('lightsOff.reset')}`}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
});
