import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/i18n';

import { LauncherColors } from './launcher-colors';

// 홈 화면 맨 위: 왼쪽 앱 이름, 오른쪽 둥근 설정 버튼
export function LauncherHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole="header">
        🎒 {t('launcher.title')}
      </Text>
      <Pressable
        onPress={onOpenSettings}
        accessibilityRole="button"
        accessibilityLabel={t('launcher.openSettings')}
        hitSlop={8}
        style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
        <Text style={styles.icon}>⚙️</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  title: {
    color: LauncherColors.text,
    fontSize: 22,
    fontWeight: 800,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: LauncherColors.surface,
  },
  pressed: {
    opacity: 0.6,
  },
  icon: {
    fontSize: 18,
    lineHeight: 22,
  },
});
