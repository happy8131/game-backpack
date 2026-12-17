import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { TIER_LABEL_KEYS, type GameInfo, type Tier } from '@/games/types';
import { useI18n } from '@/i18n';

type GameCardProps = {
  game: GameInfo;
  locked: boolean;
  // 등급은 모자라지만 맛보기 스테이지로 들어갈 수 있음 (자물쇠 대신 "맛보기" 표시)
  trial?: boolean;
  requiredTier: Tier;
  onPress?: () => void;
};

// 런처에 표시하는 게임 카드. 잠긴 게임은 흐리게 하고 자물쇠와 필요한 등급을 보여준다.
// 맛보기로만 들어갈 수 있는 게임(무료 사용자의 베이직 게임)은 흐리게 하지 않고 "맛보기" 표시를 단다.
export function GameCard({ game, locked, trial = false, requiredTier, onPress }: GameCardProps) {
  const { t } = useI18n();
  const title = t(game.titleKey);
  const tierLabel = t(TIER_LABEL_KEYS[requiredTier]);
  const accessibilityLabel = locked
    ? t('gameCard.lockedLabel', { title, tier: tierLabel })
    : trial
      ? t('gameCard.trialLabel', { title, count: game.trialStages ?? 0 })
      : title;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={[styles.content, locked && styles.lockedContent]}>
          <ThemedText style={styles.emoji}>{game.emoji}</ThemedText>
          <ThemedText type="smallBold">{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {t(game.descriptionKey)}
          </ThemedText>
        </View>

        {locked && (
          <ThemedView type="backgroundSelected" style={styles.lockBadge}>
            <ThemedText type="small">🔒 {tierLabel}</ThemedText>
          </ThemedView>
        )}
        {!locked && trial && (
          <ThemedView type="backgroundSelected" style={styles.lockBadge}>
            <ThemedText type="small">🎟️ {t('gameCard.trial')}</ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  card: {
    flex: 1,
    minHeight: 160,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  content: {
    gap: Spacing.one,
  },
  lockedContent: {
    opacity: 0.4,
  },
  emoji: {
    fontSize: 36,
    lineHeight: 44,
  },
  lockBadge: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.three,
  },
});
