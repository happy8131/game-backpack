import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';

// 설정 화면 섹션들이 함께 쓰는 모양 (제목 + 둥근 묶음 + 줄)
export const settingsStyles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  sectionTitle: {
    paddingHorizontal: Spacing.two,
  },
  group: {
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
});
