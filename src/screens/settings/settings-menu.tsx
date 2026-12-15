import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useI18n, type MessageKey } from '@/i18n';

import { settingsStyles } from './settings-styles';

// 설정 첫 화면에서 고를 수 있는 하위 창
export type SettingsPage = 'general' | 'language';

// 아이콘 칸 목록 (기능을 만들 때마다 한 줄씩 추가한다)
const MENU_ITEMS: { page: SettingsPage; icon: string; labelKey: MessageKey }[] = [
  { page: 'general', icon: '⚙️', labelKey: 'settings.general' },
  { page: 'language', icon: '🌐', labelKey: 'settings.language' },
];

// 설정 첫 화면: 아이콘 칸을 누르면 해당 하위 창으로 바뀐다
export function SettingsMenu({ onOpen }: { onOpen: (page: SettingsPage) => void }) {
  const { t } = useI18n();

  return (
    <View style={styles.grid}>
      {MENU_ITEMS.map((item) => (
        <Pressable
          key={item.page}
          onPress={() => onOpen(item.page)}
          accessibilityRole="button"
          accessibilityLabel={t(item.labelKey)}
          style={({ pressed }) => [styles.cell, pressed && settingsStyles.pressed]}>
          <ThemedView type="backgroundElement" style={styles.iconBox}>
            <ThemedText style={styles.icon}>{item.icon}</ThemedText>
          </ThemedView>
          <ThemedText type="small" style={styles.label} numberOfLines={2}>
            {t(item.labelKey)}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const ICON_BOX_SIZE = 64;

const styles = StyleSheet.create({
  // 한 줄에 3칸
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.three,
  },
  cell: {
    width: '33.33%',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  iconBox: {
    width: ICON_BOX_SIZE,
    height: ICON_BOX_SIZE,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 32,
    lineHeight: 40,
  },
  label: {
    textAlign: 'center',
  },
});
