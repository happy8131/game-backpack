import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import {
  commonSounds,
  setFeedbackSetting,
  useFeedbackSettings,
  vibrate,
  type FeedbackSettingKey,
} from '@/feedback';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type MessageKey } from '@/i18n';

import { SETTINGS_ACCENT, settingsStyles } from './settings-styles';

// 소리와 진동 설정 줄 (위에서부터 표시)
const FEEDBACK_ROWS: { key: FeedbackSettingKey; icon: string; labelKey: MessageKey }[] = [
  { key: 'soundEffects', icon: '🔊', labelKey: 'settings.soundEffects' },
  { key: 'music', icon: '🎵', labelKey: 'settings.music' },
  { key: 'haptics', icon: '📳', labelKey: 'settings.haptics' },
];

// 일반 설정 창: 효과음, 배경음, 진동 켜기/끄기 (바로 저장된다)
export function GeneralSettings() {
  const { t } = useI18n();
  const theme = useTheme();
  const feedbackSettings = useFeedbackSettings();

  // 켤 때 바로 느껴 볼 수 있게 소리나 진동을 한 번 낸다 (배경음은 게임 화면에서만 재생)
  const changeFeedback = (key: FeedbackSettingKey, enabled: boolean) => {
    setFeedbackSetting(key, enabled);
    if (!enabled) return;
    if (key === 'soundEffects') commonSounds.play('tap');
    if (key === 'haptics') vibrate('selection');
  };

  return (
    <ScrollView>
      <ThemedText type="smallBold" themeColor="textSecondary" style={settingsStyles.groupTitle}>
        {t('settings.feedback')}
      </ThemedText>
      <ThemedView type="backgroundElement" style={settingsStyles.group}>
        {FEEDBACK_ROWS.map((row, index) => (
          <View
            key={row.key}
            style={[
              styles.row,
              index > 0 && {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.backgroundSelected,
              },
            ]}>
            <ThemedText style={styles.icon}>{row.icon}</ThemedText>
            <ThemedText type="default" style={styles.label}>
              {t(row.labelKey)}
            </ThemedText>
            <Switch
              value={feedbackSettings[row.key]}
              onValueChange={(enabled) => changeFeedback(row.key, enabled)}
              trackColor={{ true: SETTINGS_ACCENT }}
              accessibilityLabel={t(row.labelKey)}
            />
          </View>
        ))}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
  },
  icon: {
    fontSize: 20,
    lineHeight: 26,
  },
  label: {
    flex: 1,
  },
});
