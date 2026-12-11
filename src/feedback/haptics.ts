import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { getFeedbackSettings } from './settings';

// selection: 아주 가벼운 톡 (선택, 칸 누르기)
// light/medium/heavy: 부딪힘 세기
// success/warning/error: 결과 알림 (클리어, 주의, 실패)
export type HapticKind = 'selection' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

const IMPACT_STYLES = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
} as const;

const NOTIFICATION_TYPES = {
  success: Haptics.NotificationFeedbackType.Success,
  warning: Haptics.NotificationFeedbackType.Warning,
  error: Haptics.NotificationFeedbackType.Error,
} as const;

function requestHaptic(kind: HapticKind): Promise<void> {
  if (kind === 'selection') return Haptics.selectionAsync();
  if (kind in IMPACT_STYLES) {
    return Haptics.impactAsync(IMPACT_STYLES[kind as keyof typeof IMPACT_STYLES]);
  }
  return Haptics.notificationAsync(NOTIFICATION_TYPES[kind as keyof typeof NOTIFICATION_TYPES]);
}

// 진동. 설정이 꺼져 있거나 웹, 지원하지 않는 기기면 조용히 넘어간다.
export function vibrate(kind: HapticKind): void {
  if (!getFeedbackSettings().haptics || Platform.OS === 'web') return;
  requestHaptic(kind).catch(() => {});
}
