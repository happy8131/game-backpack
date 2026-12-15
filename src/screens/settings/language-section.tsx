import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import {
  APP_LANGUAGES,
  LANGUAGE_NATIVE_NAMES,
  useI18n,
  type LanguageSetting,
} from '@/i18n';

import { SettingsSection, useRowDividerStyle } from './settings-section';
import { settingsStyles } from './settings-styles';

// 언어 선택: 기기 설정 따르기 + 지원 언어 전체 (languages.ts의 APP_LANGUAGES)
export function LanguageSection() {
  const { t, languageSetting, setLanguageSetting } = useI18n();
  const theme = useTheme();
  const dividerStyle = useRowDividerStyle();

  const options: { value: LanguageSetting; label: string }[] = [
    { value: 'system', label: t('settings.languageSystem') },
    ...APP_LANGUAGES.map((language) => ({
      value: language,
      label: LANGUAGE_NATIVE_NAMES[language],
    })),
  ];

  return (
    <SettingsSection title={t('settings.language')}>
      {options.map((option, index) => {
        const selected = option.value === languageSetting;
        return (
          <Pressable
            key={option.value}
            onPress={() => setLanguageSetting(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={({ pressed }) => [
              settingsStyles.row,
              dividerStyle(index),
              pressed && { backgroundColor: theme.backgroundSelected },
            ]}>
            <ThemedText type="default">{option.label}</ThemedText>
            {selected && <ThemedText style={styles.check}>✓</ThemedText>}
          </Pressable>
        );
      })}
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  check: {
    color: '#3c87f7',
    fontWeight: 700,
  },
});
