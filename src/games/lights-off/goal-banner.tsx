import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

// 켜진 불 색과 맞춘 안내 배경 (밝은/어두운 테마 모두에서 글자가 잘 보이게 글자색을 고정)
const BANNER_COLOR = '#fff4c2';
const BANNER_BORDER = '#ffd23f';
const BANNER_TEXT = '#4a3b00';

// 판 위 목표 안내: 무엇을 하면 클리어인지와 누르기 규칙
export function GoalBanner() {
  const { t } = useI18n();
  return (
    <View style={styles.banner} accessible accessibilityRole="text">
      <ThemedText type="smallBold" style={[styles.goal, { color: BANNER_TEXT }]}>
        {`💡 ${t('lightsOff.goal')}`}
      </ThemedText>
      <ThemedText type="small" style={[styles.hint, { color: BANNER_TEXT }]}>
        {t('lightsOff.hint')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    borderWidth: 2,
    borderColor: BANNER_BORDER,
    backgroundColor: BANNER_COLOR,
  },
  goal: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
    opacity: 0.85,
  },
});
