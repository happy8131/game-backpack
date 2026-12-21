import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { GoalPreview } from './goal-preview';

// 조각 나무색과 맞춘 안내 배경 (밝은/어두운 테마 모두에서 글자가 잘 보이게 글자색을 고정)
const BANNER_COLOR = '#fff0d6';
const BANNER_BORDER = '#f4c27a';
const BANNER_TEXT = '#4a2a06';

// 판 위 목표 안내: 왼쪽에 맞춘 모양 미리 보기, 오른쪽에 짧은 설명
export function GoalBanner({ size }: { size: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.banner}>
      <GoalPreview size={size} />
      <View style={styles.texts} accessible accessibilityRole="text">
        <ThemedText type="smallBold" style={[styles.goal, { color: BANNER_TEXT }]}>
          {`🔢 ${t('numberSlide.goal')}`}
        </ThemedText>
        <ThemedText type="small" style={[styles.hint, { color: BANNER_TEXT }]}>
          {t('numberSlide.hint')}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    borderWidth: 2,
    borderColor: BANNER_BORDER,
    backgroundColor: BANNER_COLOR,
  },
  texts: {
    flex: 1,
    gap: Spacing.one,
  },
  goal: {
    fontSize: 16,
    lineHeight: 22,
  },
  hint: {
    opacity: 0.85,
  },
});
