import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

// 판 아래 "처음부터" 버튼 (같은 문제를 처음 배치로 되돌림). 아직 안 밀었으면 흐리게
export function ResetButton({ canReset, onReset }: { canReset: boolean; onReset: () => void }) {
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
      <ThemedText type="smallBold">{`↺ ${t('numberSlide.reset')}`}</ThemedText>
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
