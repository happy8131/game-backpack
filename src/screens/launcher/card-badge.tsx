import { StyleSheet, Text, View } from 'react-native';

import { TIER_LABEL_KEYS, type GameInfo } from '@/games/types';
import { useI18n } from '@/i18n';

import type { CardAccess } from './game-access';
import { LauncherColors } from './launcher-colors';

// 카드 왼쪽 위 배지: 잠김이면 🔒 필요한 등급, 맛보기면 🎟️ 맛보기. 열린 게임은 없음
export function CardBadge({ game, access }: { game: GameInfo; access: CardAccess }) {
  const { t } = useI18n();
  if (access === 'open') return null;
  const label =
    access === 'locked' ? `🔒 ${t(TIER_LABEL_KEYS[game.minTier])}` : `🎟️ ${t('gameCard.trial')}`;
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: LauncherColors.badge,
  },
  text: {
    color: LauncherColors.text,
    fontSize: 11,
    fontWeight: 700,
  },
});
