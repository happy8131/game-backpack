import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';

// 설정 모달에서 함께 쓰는 색 (밝은·어두운 테마 모두 잘 보이는 색)
export const SETTINGS_ACCENT = '#3c87f7';
export const SETTINGS_ACCENT_PRESSED = '#2f6fd1';

// 설정 모달 조각들이 함께 쓰는 모양
export const settingsStyles = StyleSheet.create({
  // 회색 묶음 상자 (줄 목록, 언어 칸)
  group: {
    borderRadius: Spacing.two + Spacing.one,
    overflow: 'hidden',
  },
  // 묶음 위 작은 제목
  groupTitle: {
    textAlign: 'center',
    marginBottom: Spacing.two,
  },
  pressed: {
    opacity: 0.6,
  },
});
