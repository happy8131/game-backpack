import { Platform, Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

import type { StageResults } from '../stage-progress';
import { getStarTotals, isStageUnlocked } from '../stages';
import { StageStars } from '../ui/stage-stars';
import { StarTotal } from '../ui/star-total';
import { MEMORY_MATCH_STAGES } from './stages';

// 웹에서는 가로 밀기만 이 탭이 받고 세로 밀기는 브라우저에 넘긴다 (RN 스타일 타입에는 없는 CSS 속성)
const WEB_PAN_X = Platform.OS === 'web' ? ({ touchAction: 'pan-x' } as ViewStyle) : null;

type StagePickerProps = {
  stageId: string;
  // 스테이지별 최고 기록 (기록이 있으면 클리어)
  bestResults: StageResults;
  onSelect: (stageId: string) => void;
};

// 스테이지 탭 줄: 왼쪽에 모은 별 합계(고정), 오른쪽에 가로로 밀리는 스테이지 탭.
// 탭마다 최고 별을 보여 주고, 깬 스테이지와 바로 다음 스테이지만 누를 수 있다 (나머지는 🔒).
// (스테이지 선택 화면은 16번 작업)
export function StagePicker({ stageId, bestResults, onSelect }: StagePickerProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const totals = getStarTotals(MEMORY_MATCH_STAGES, bestResults);
  return (
    <View style={styles.row}>
      <StarTotal earned={totals.earned} max={totals.max} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        // 가로로 밀 때 세로로 같이 움직이거나 튕기지 않게 한다 (iOS)
        directionalLockEnabled
        alwaysBounceVertical={false}
        style={[styles.picker, WEB_PAN_X]}
        contentContainerStyle={styles.list}>
        {MEMORY_MATCH_STAGES.map((stage, index) => {
          const selected = stage.id === stageId;
          const unlocked = isStageUnlocked(MEMORY_MATCH_STAGES, bestResults, stage.id);
          const stars = bestResults.get(stage.id)?.stars ?? 0;
          const { columns, rows } = stage.config;
          const number = index + 1;
          return (
            <Pressable
              key={stage.id}
              onPress={() => onSelect(stage.id)}
              disabled={!unlocked}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !unlocked }}
              accessibilityLabel={
                unlocked
                  ? t('memoryMatch.stageOptionWithStars', { number, columns, rows, stars })
                  : t('memoryMatch.stageLocked', { number })
              }
              style={[
                styles.chip,
                { backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement },
                !unlocked && styles.lockedChip,
              ]}>
              <ThemedText type="smallBold" themeColor={selected ? 'text' : 'textSecondary'}>
                {unlocked ? `${columns}×${rows}` : `🔒 ${columns}×${rows}`}
              </ThemedText>
              {unlocked && <StageStars stars={stars} />}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    // 고정 영역 안에서 화면 너비를 다 쓴다 (가운데 정렬 때문에 줄어들지 않게)
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  picker: {
    flex: 1,
    flexGrow: 1,
  },
  list: {
    gap: Spacing.two,
  },
  chip: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.three,
    justifyContent: 'center',
  },
  lockedChip: {
    opacity: 0.5,
  },
});
