import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  APP_LANGUAGES,
  LANGUAGE_NATIVE_NAMES,
  useI18n,
  type LanguageSetting,
} from '@/i18n';

// 설정 화면. 항목은 기능을 만들 때마다 하나씩 추가한다 (지금은 언어)
export function SettingsScreen() {
  const { t, languageSetting, setLanguageSetting } = useI18n();
  const theme = useTheme();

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
  check: {
    color: '#3c87f7',
    fontWeight: 700,
  },
});
