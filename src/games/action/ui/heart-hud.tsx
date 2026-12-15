import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { PauseButton } from './pause-button';

type HeartHudProps = {
  stageNumber: number;
  hearts: number;
  maxHearts: number;
  // 하트 칸을 읽어 줄 문구 (예: "남은 하트 2개")
  heartsLabel: string;
  // 진행 중에만 일시정지 버튼을 보여 준다
  onPause: (() => void) | null;
};

// 캔버스 위 상태 줄 (하트를 쓰는 액션 게임 공통): 스테이지 번호 · 남은 하트 · 일시정지 버튼
export function HeartHud({ stageNumber, hearts, maxHearts, heartsLabel, onPause }: HeartHudProps) {
  const { t } = useI18n();
  const slots = Array.from({ length: maxHearts }, (_, index) => index + 1);
  return (
    <View style={styles.row}>
      <ThemedText type="smallBold" style={styles.side}>
        {t('stages.stage', { number: stageNumber })}
      </ThemedText>
      <ThemedText style={styles.hearts} accessibilityLabel={heartsLabel}>
        {slots.map((slot) => (slot <= hearts ? '❤️' : '🤍')).join(' ')}
      </ThemedText>
      <View style={[styles.side, styles.right]}>{onPause && <PauseButton onPress={onPause} />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    // 일시정지 버튼이 있다 없다 해도 높이가 바뀌지 않게
    minHeight: 40,
  },
  // 양쪽 칸을 같은 너비로 둬서 하트가 가운데에 오게 한다
  side: {
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
  },
  hearts: {
    fontSize: 18,
    lineHeight: 24,
  },
});
