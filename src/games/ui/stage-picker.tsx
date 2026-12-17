import { Platform, Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

import type { StageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { DEFAULT_MAX_STARS, getStarTotals, isStageUnlocked, passedStages, type StageDefinition, type StarCount } from '../stages';
import { StageStars } from './stage-stars';
import { StarTotal } from './star-total';

// 웹에서는 가로 밀기만 이 탭이 받고 세로 밀기는 브라우저에 넘긴다 (RN 스타일 타입에는 없는 CSS 속성)
const WEB_PAN_X = Platform.OS === 'web' ? ({ touchAction: 'pan-x' } as ViewStyle) : null;

type StagePickerProps<TConfig> = {
  stages: readonly StageDefinition<TConfig, unknown>[];
  stageId: string;
  // 스테이지별 최고 기록 (기록이 있으면 클리어)
  bestResults: StageResults;
  onSelect: (stageId: string) => void;
  // 탭에 보일 글자 (예: "4×3", "12")
  getLabel: (stage: StageDefinition<TConfig, unknown>, number: number) => string;
  // 열린 탭을 화면 읽기 기능으로 읽을 때의 설명
  getAccessibilityLabel: (stage: StageDefinition<TConfig, unknown>, number: number, stars: StarCount | 0) => string;
  // 스테이지마다 받을 수 있는 별 수 (보통 3, 비행기 슈팅 5)
  maxStars?: number;
  // 모든 스테이지를 연다 (개발 중 확인용)
  unlockAll?: boolean;
  // 다음 스테이지가 열리려면 앞 스테이지에서 받아야 하는 별 수 (기본 1: 깨기만 하면 열림)
  minStarsToUnlock?: number;
};

// 스테이지 탭 줄 (스테이지 게임 공통): 왼쪽에 모은 별 합계(고정), 오른쪽에 가로로 밀리는 스테이지 탭.
// 탭마다 최고 별을 보여 주고, 깬 스테이지와 바로 다음 스테이지만 누를 수 있다 (나머지는 🔒).
// 구독 등급이 모자란 스테이지(무료 맛보기 밖)는 "🔒 베이직"으로 보이고, 누르면 구독 안내를 띄운다.
// (따로 된 스테이지 선택 화면은 16번에서 써 보고 탭 줄로 되돌림)
export function StagePicker<TConfig>({
  stages,
  stageId,
  bestResults,
  onSelect,
  getLabel,
  getAccessibilityLabel,
  maxStars = DEFAULT_MAX_STARS,
  unlockAll = false,
  minStarsToUnlock = 1,
}: StagePickerProps<TConfig>) {
  const theme = useTheme();
  const { t } = useI18n();
  const session = useStageSession();
  const totals = getStarTotals(stages, bestResults, maxStars);
  const cleared = minStarsToUnlock > 1 ? passedStages(bestResults, minStarsToUnlock) : bestResults;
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
        {stages.map((stage, index) => {
          const selected = stage.id === stageId;
          const tierLocked = !session.canPlayStage(index);
          const unlocked = !tierLocked && (unlockAll || isStageUnlocked(stages, cleared, stage.id));
          const stars = bestResults.get(stage.id)?.stars ?? 0;
          const number = index + 1;
          const label = getLabel(stage, number);
          return (
            <Pressable
              key={stage.id}
              onPress={() => (tierLocked ? session.showSubscribeGuide() : onSelect(stage.id))}
              // 앞 스테이지 잠금은 누를 수 없다. 등급 잠금은 눌러서 구독 안내를 본다
              disabled={!unlocked && !tierLocked}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !unlocked }}
              accessibilityLabel={
                tierLocked
                  ? t('stages.tierLocked', { number, tier: session.lockedTierLabel })
                  : unlocked
                    ? getAccessibilityLabel(stage, number, stars)
                    : t('stages.stageLocked', { number })
              }
              style={[
                styles.chip,
                { backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement },
                !unlocked && styles.lockedChip,
              ]}>
              <ThemedText type="smallBold" themeColor={selected ? 'text' : 'textSecondary'}>
                {unlocked ? label : `🔒 ${label}`}
              </ThemedText>
              {tierLocked && (
                <ThemedText type="small" themeColor="textSecondary" style={styles.tierText}>
                  {session.lockedTierLabel}
                </ThemedText>
              )}
              {unlocked && <StageStars stars={stars} max={maxStars} />}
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
  tierText: {
    fontSize: 10,
    lineHeight: 13,
  },
});
