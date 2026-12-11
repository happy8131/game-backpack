import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

import { settingsStyles } from './settings-styles';

// 설정 섹션 틀: 제목과 줄 묶음
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={settingsStyles.section}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={settingsStyles.sectionTitle}>
        {title}
      </ThemedText>
      <ThemedView type="backgroundElement" style={settingsStyles.group}>
        {children}
      </ThemedView>
    </View>
  );
}

// 두 번째 줄부터 위에 얇은 구분선을 넣는다
export function useRowDividerStyle() {
  const theme = useTheme();
  return (index: number) =>
    index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.backgroundSelected };
}
