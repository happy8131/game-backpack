import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { GameInfo } from '@/games/types';
import { useI18n } from '@/i18n';

import { CardBadge } from './card-badge';
import { cardAccessibilityLabel, type CardAccess } from './game-access';
import { GameArt } from './game-art';
import { LauncherColors } from './launcher-colors';

type GameTileProps = {
  game: GameInfo;
  access: CardAccess;
  onPress: () => void;
};

// 작은 게임 카드 (한 줄에 3개): 정사각형 그림과 그 아래 게임 이름. 잠긴 게임은 그림을 어둡게
export function GameTile({ game, access, onPress }: GameTileProps) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={cardAccessibilityLabel(t, game, access)}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <View>
        <GameArt game={game} emojiSize={44} style={[styles.art, access === 'locked' && styles.locked]} />
        <CardBadge game={game} access={access} />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {t(game.titleKey)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    gap: 6,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
  art: {
    width: '100%',
    aspectRatio: 1,
  },
  locked: {
    opacity: 0.45,
  },
  title: {
    color: LauncherColors.text,
    fontSize: 13,
    fontWeight: 600,
  },
});
