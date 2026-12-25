import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';

import { StarTotal } from '../ui/star-total';

// 지도 아래: 모은 별 합계와 "▶ 시작" 버튼
export function MapFooter({ earned, max, canStart, onStart }: { earned: number; max: number; canStart: boolean; onStart: () => void }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.footer, { paddingBottom: 10 + Math.max(0, 8 - insets.bottom) }]}>
      <StarTotal earned={earned} max={max} />
      <Pressable
        onPress={onStart}
        disabled={!canStart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.start, !canStart && styles.disabled, pressed && styles.pressed]}>
        <Text style={styles.startText}>{t('jungle.map.start')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  start: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#ff9f1c',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.75,
  },
  startText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
});
