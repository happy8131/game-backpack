import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type GameLoadingProps = {
  emoji: string;
  title: string;
};

// 액션 게임을 여는 동안 덮어 두는 로딩 화면 (2026-12-18 사용자 요청): 게임 아이콘이 통통 튀고, 이름과 "불러오는 중"
export function GameLoading({ emoji, title }: GameLoadingProps) {
  const { t } = useI18n();
  const theme = useTheme();
  const bounce = useSharedValue(0);

  useEffect(() => {
    bounce.set(withRepeat(withTiming(1, { duration: 450 }), -1, true));
  }, [bounce]);

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -14 * bounce.get() }, { scale: 1 + 0.06 * bounce.get() }],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, styles.container, { backgroundColor: theme.background }]}>
      <Animated.Text style={[styles.emoji, emojiStyle]}>{emoji}</Animated.Text>
      <ThemedText type="subtitle">{title}</ThemedText>
      <View style={styles.row}>
        <ActivityIndicator color={theme.textSecondary} />
        <ThemedText type="default" themeColor="textSecondary">
          {t('game.loading')}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  emoji: {
    fontSize: 72,
    lineHeight: 88,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
