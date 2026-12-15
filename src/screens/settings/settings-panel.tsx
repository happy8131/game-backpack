import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

import { SETTINGS_ACCENT, settingsStyles } from './settings-styles';

type SettingsPanelProps = {
  title: string;
  onClose: () => void;
  // 있으면 제목 왼쪽에 뒤로 버튼을 보여준다 (하위 설정 창)
  onBack?: () => void;
  children: ReactNode;
};

// 설정 모달의 창 틀: 색 있는 제목 줄(뒤로·닫기 버튼) + 내용
export function SettingsPanel({ title, onClose, onBack, children }: SettingsPanelProps) {
  const { t } = useI18n();
  const theme = useTheme();

  return (
    <View style={[styles.panel, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.headerSide}>
          {onBack && (
            <HeaderButton label={t('settings.back')} icon="‹" onPress={onBack} />
          )}
        </View>
        <ThemedText type="default" style={styles.title} numberOfLines={1}>
          {title}
        </ThemedText>
        <View style={[styles.headerSide, styles.headerSideRight]}>
          <HeaderButton label={t('settings.close')} icon="✕" onPress={onClose} />
        </View>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

function HeaderButton({ label, icon, onPress }: { label: string; icon: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={Spacing.two}
      style={({ pressed }) => [styles.headerButton, pressed && settingsStyles.pressed]}>
      <ThemedText style={styles.headerIcon}>{icon}</ThemedText>
    </Pressable>
  );
}

const HEADER_SIDE_WIDTH = 44;

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxHeight: '100%',
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SETTINGS_ACCENT,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  headerSide: {
    width: HEADER_SIDE_WIDTH,
  },
  headerSideRight: {
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: 700,
  },
  headerButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    color: '#ffffff',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
  },
  // 내용이 길면 각 창이 스스로 스크롤한다
  body: {
    flexShrink: 1,
    padding: Spacing.three,
  },
});
