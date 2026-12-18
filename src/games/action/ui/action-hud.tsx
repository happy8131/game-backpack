import { StyleSheet, Text, View } from 'react-native';

import { TopBarColors } from '../../ui/top-bar-colors';

type ActionHudProps = {
  // 윗줄 (예: "스테이지 3", "코스 2")
  title: string;
  // 하트를 쓰는 게임만
  hearts?: number;
  maxHearts?: number;
  heartsLabel?: string;
  // 아랫줄 오른쪽 글자 (점수, 순위·시간 등)
  detail?: string;
};

// 위 막대 가운데 상태 표시 (액션 게임 공통): 윗줄 스테이지, 아랫줄 하트와 점수
export function ActionHud({ title, hearts, maxHearts, heartsLabel, detail }: ActionHudProps) {
  const slots = maxHearts ? Array.from({ length: maxHearts }, (_, index) => index + 1) : [];
  return (
    <View style={styles.box}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.line}>
        {hearts !== undefined && slots.length > 0 && (
          <Text style={styles.hearts} accessibilityLabel={heartsLabel}>
            {slots.map((slot) => (slot <= hearts ? '❤️' : '🤍')).join('')}
          </Text>
        )}
        {detail ? (
          <Text style={styles.detail} numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: TopBarColors.button,
  },
  title: {
    color: TopBarColors.textSecondary,
    fontSize: 11,
    fontWeight: 700,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hearts: {
    fontSize: 13,
    lineHeight: 18,
  },
  detail: {
    color: TopBarColors.text,
    fontSize: 13,
    fontWeight: 800,
    fontVariant: ['tabular-nums'],
  },
});
