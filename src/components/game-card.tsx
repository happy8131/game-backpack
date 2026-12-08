import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { TIER_LABELS, type GameInfo, type Tier } from '@/games/types';

type GameCardProps = {
  game: GameInfo;
  locked: boolean;
  requiredTier: Tier;
  onPress?: () => void;
};

// 런처에 표시하는 게임 카드. 잠긴 게임은 흐리게 하고 자물쇠와 필요한 등급을 보여준다.
export function GameCard({ game, locked, requiredTier, onPress }: GameCardProps) {
  const accessibilityLabel = locked
    ? `${game.title}, 잠김, ${TIER_LABELS[requiredTier]} 이상 이용 가능`
    : game.title;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={[styles.content, locked && styles.lockedContent]}>
          <ThemedText style={styles.emoji}>{game.emoji}</ThemedText>
          <ThemedText type="smallBold">{game.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {game.description}
          </ThemedText>
        </View>

        {locked && (
          <ThemedView type="backgroundSelected" style={styles.lockBadge}>
            <ThemedText type="small">🔒 {TIER_LABELS[requiredTier]}</ThemedText>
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
