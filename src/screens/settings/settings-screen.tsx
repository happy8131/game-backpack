import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import {
  playSound,
  setFeedbackSetting,
  useFeedbackSettings,
  vibrate,
  type FeedbackSettingKey,
} from '@/feedback';
import { useTheme } from '@/hooks/use-theme';
import {
  APP_LANGUAGES,
  LANGUAGE_NATIVE_NAMES,
  useI18n,
  type LanguageSetting,
  type MessageKey,
} from '@/i18n';

// 소리와 진동 설정 항목 (위에서부터 표시)
const FEEDBACK_ROWS: { key: FeedbackSettingKey; labelKey: MessageKey }[] = [
  { key: 'soundEffects', labelKey: 'settings.soundEffects' },
  { key: 'music', labelKey: 'settings.music' },
  { key: 'haptics', labelKey: 'settings.haptics' },
];

// 설정 화면. 항목은 기능을 만들 때마다 하나씩 추가한다 (지금은 소리와 진동, 언어)
export function SettingsScreen() {
  const { t, languageSetting, setLanguageSetting } = useI18n();
  const theme = useTheme();
  const feedbackSettings = useFeedbackSettings();

  // 켤 때 바로 느껴 볼 수 있게 소리나 진동을 한 번 낸다 (배경음은 게임 화면에서만 재생)
  const changeFeedback = (key: FeedbackSettingKey, enabled: boolean) => {
    setFeedbackSetting(key, enabled);
    if (!enabled) return;
    if (key === 'soundEffects') playSound('tap');
    if (key === 'haptics') vibrate('selection');
  };

  const options: { value: LanguageSetting; label: string }[] = [
    { value: 'system', label: t('settings.languageSystem') },
    ...APP_LANGUAGES.map((language) => ({
      value: language,
      label: LANGUAGE_NATIVE_NAMES[language],
    })),
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
            {t('settings.feedback')}
          </ThemedText>
          <ThemedView type="backgroundElement" style={styles.group}>
            {FEEDBACK_ROWS.map((row, index) => (
              <View
                key={row.key}
                style={[
                  styles.row,
                  styles.switchRow,
                  index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.backgroundSelected },
                ]}>
                <ThemedText type="default">{t(row.labelKey)}</ThemedText>
                <Switch
                  value={feedbackSettings[row.key]}
                  onValueChange={(enabled) => changeFeedback(row.key, enabled)}
                  accessibilityLabel={t(row.labelKey)}
                />
              </View>
            ))}
          </ThemedView>
        </View>
        <View style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
            {t('settings.language')}
          </ThemedText>
          <ThemedView type="backgroundElement" style={styles.group}>
            {options.map((option, index) => {
              const selected = option.value === languageSetting;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setLanguageSetting(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={({ pressed }) => [
                    styles.row,
                    index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.backgroundSelected },
                    pressed && { backgroundColor: theme.backgroundSelected },
                  ]}>
                  <ThemedText type="default">{option.label}</ThemedText>
                  {selected && <ThemedText style={styles.check}>✓</ThemedText>}
                </Pressable>
              );
            })}
          </ThemedView>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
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
  switchRow: {
    // 스위치가 글자보다 높아서, 언어 줄과 높이가 비슷하도록 위아래 여백을 줄인다
    paddingVertical: Spacing.two + Spacing.one,
  },
  check: {
    color: '#3c87f7',
    fontWeight: 700,
  },
});
