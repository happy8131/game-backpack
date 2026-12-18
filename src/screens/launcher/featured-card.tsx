import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { GameInfo } from '@/games/types';
import { useI18n } from '@/i18n';

import { CardBadge } from './card-badge';
import { cardAccessibilityLabel, type CardAccess } from './game-access';
import { GameArt } from './game-art';
import { LauncherColors } from './launcher-colors';

type FeaturedCardProps = {
  game: GameInfo;
  access: CardAccess;
  onPress: () => void;
};

// 큰 추천 카드: 넓은 그림 위 아래쪽에 게임 이름·장르와 "플레이" 버튼. 카드 어디를 눌러도 게임이 열린다
export function FeaturedCard({ game, access, onPress }: FeaturedCardProps) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={cardAccessibilityLabel(t, game, access)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <GameArt game={game} emojiSize={84} style={styles.art} />
      <CardBadge game={game} access={access} />
      {/* 글자가 그림 위에서도 잘 보이게 아래쪽을 어둡게 깐다 */}
      <View style={styles.bottom}>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {t(game.titleKey)}
          </Text>
          <Text style={styles.genre}>{t(game.genre === 'action' ? 'genre.action' : 'genre.puzzle')}</Text>
        </View>
        <View style={styles.play}>
          <Text style={styles.playText}>{access === 'locked' ? '🔒' : t('launcher.play')}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  art: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: 'rgba(10, 10, 24, 0.55)',
  },
  info: {
    flex: 1,
  },
  title: {
    color: LauncherColors.text,
    fontSize: 18,
    fontWeight: 700,
  },
  genre: {
    color: LauncherColors.textSecondary,
    fontSize: 12,
  },
  play: {
    minWidth: 76,
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: LauncherColors.play,
  },
  playText: {
    color: LauncherColors.text,
    fontSize: 15,
    fontWeight: 700,
  },
});
