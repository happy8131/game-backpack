import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  commonSounds,
  setFeedbackSetting,
  useFeedbackSettings,
  vibrate,
  type FeedbackSettingKey,
} from '@/feedback';
import { useI18n, type MessageKey } from '@/i18n';

import { SettingsSection, useRowDividerStyle } from './settings-section';
import { settingsStyles } from './settings-styles';

// 소리와 진동 설정 항목 (위에서부터 표시)
const FEEDBACK_ROWS: { key: FeedbackSettingKey; labelKey: MessageKey }[] = [
  { key: 'soundEffects', labelKey: 'settings.soundEffects' },
  { key: 'music', labelKey: 'settings.music' },
  { key: 'haptics', labelKey: 'settings.haptics' },
];

// 효과음, 배경음, 진동 켜기/끄기
export function FeedbackSection() {
  const { t } = useI18n();
  const feedbackSettings = useFeedbackSettings();
  const dividerStyle = useRowDividerStyle();

  // 켤 때 바로 느껴 볼 수 있게 소리나 진동을 한 번 낸다 (배경음은 게임 화면에서만 재생)
  const changeFeedback = (key: FeedbackSettingKey, enabled: boolean) => {
    setFeedbackSetting(key, enabled);
    if (!enabled) return;
    if (key === 'soundEffects') commonSounds.play('tap');
    if (key === 'haptics') vibrate('selection');
  };

  return (
    <SettingsSection title={t('settings.feedback')}>
      {FEEDBACK_ROWS.map((row, index) => (
        <View key={row.key} style={[settingsStyles.row, styles.switchRow, dividerStyle(index)]}>
          <ThemedText type="default">{t(row.labelKey)}</ThemedText>
          <Switch
            value={feedbackSettings[row.key]}
            onValueChange={(enabled) => changeFeedback(row.key, enabled)}
            accessibilityLabel={t(row.labelKey)}
          />
        </View>
      ))}
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    // 스위치가 글자보다 높아서, 언어 줄과 높이가 비슷하도록 위아래 여백을 줄인다
    paddingVertical: Spacing.two + Spacing.one,
  },
});
