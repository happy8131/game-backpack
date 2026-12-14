import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

// 판 위에 겹쳐 뜨는 결과 패널 틀 (스테이지 게임의 클리어, 실패 패널이 함께 쓴다)
export function ResultOverlay({ delayMs, children }: { delayMs: number; children: ReactNode }) {
  return (
    <Animated.View entering={FadeIn.delay(delayMs).duration(250)} style={styles.overlay}>
      <ThemedView type="backgroundElement" style={styles.panel}>
        {children}
      </ThemedView>
    </Animated.View>
  );
}

// 결과 패널 아래 버튼 줄
export function ResultButtons({ children }: { children: ReactNode }) {
  return <View style={styles.buttons}>{children}</View>;
}

export function ResultButton({
  label,
  onPress,
  secondary,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, pressed && styles.pressed]}>
      <ThemedText type="smallBold" style={secondary ? styles.secondaryText : styles.buttonText}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: Spacing.three,
  },
  panel: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    backgroundColor: '#3c87f7',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.five,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#3c87f7',
  },
  buttonText: {
    color: '#ffffff',
  },
  secondaryText: {
    color: '#3c87f7',
  },
  pressed: {
    opacity: 0.7,
  },
});
