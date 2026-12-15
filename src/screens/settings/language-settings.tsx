import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  APP_LANGUAGES,
  LANGUAGE_NATIVE_NAMES,
  useI18n,
  type LanguageSetting,
} from '@/i18n';

import { SETTINGS_ACCENT, SETTINGS_ACCENT_PRESSED, settingsStyles } from './settings-styles';

// 언어 창: 칸을 골라 두고 확인을 눌러야 바뀐다 (언어 이름은 항상 그 언어로 표시)
export function LanguageSettings({ onDone }: { onDone: () => void }) {
  const { t, languageSetting, setLanguageSetting } = useI18n();
  const [selected, setSelected] = useState<LanguageSetting>(languageSetting);

  const confirm = () => {
    if (selected !== languageSetting) setLanguageSetting(selected);
    onDone();
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll}>
        <ThemedView type="backgroundElement" style={[settingsStyles.group, styles.grid]}>
          {/* 기기 설정 따르기는 글이 길어서 한 줄 전체를 쓴다 */}
          <LanguageOption
            label={t('settings.languageSystem')}
            checked={selected === 'system'}
            onPress={() => setSelected('system')}
            fullWidth
          />
          {APP_LANGUAGES.map((language) => (
            <LanguageOption
              key={language}
              label={LANGUAGE_NATIVE_NAMES[language]}
              checked={selected === language}
              onPress={() => setSelected(language)}
            />
          ))}
        </ThemedView>
      </ScrollView>
      <Pressable
        onPress={confirm}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.confirmButton,
          { backgroundColor: pressed ? SETTINGS_ACCENT_PRESSED : SETTINGS_ACCENT },
        ]}>
        <ThemedText type="default" style={styles.confirmText}>
          {t('settings.confirm')}
        </ThemedText>
      </Pressable>
    </View>
  );
}

type LanguageOptionProps = {
  label: string;
  checked: boolean;
  onPress: () => void;
  fullWidth?: boolean;
};

// 체크 상자 + 언어 이름 칸 하나
function LanguageOption({ label, checked, onPress, fullWidth }: LanguageOptionProps) {
  const theme = useTheme();

  return (
    <View style={[styles.cellWrap, fullWidth && styles.cellWrapFull]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityState={{ checked }}
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.cell,
          { backgroundColor: theme.background },
          checked && styles.cellChecked,
          pressed && settingsStyles.pressed,
        ]}>
        <View
          style={[
            styles.checkbox,
            { borderColor: checked ? SETTINGS_ACCENT : theme.backgroundSelected },
            checked && styles.checkboxChecked,
          ]}>
          {checked && <ThemedText style={styles.checkMark}>✓</ThemedText>}
        </View>
        <ThemedText type="small" style={styles.cellLabel} numberOfLines={1}>
          {label}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const CELL_GAP = Spacing.two;
const CHECKBOX_SIZE = 22;

const styles = StyleSheet.create({
  container: {
    flexShrink: 1,
    gap: Spacing.three,
  },
  scroll: {
    flexShrink: 1,
  },
  // 한 줄에 2칸. 칸 바깥 여백의 절반씩을 각 칸에 줘서 간격을 맞춘다
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: CELL_GAP / 2,
  },
  cellWrap: {
    width: '50%',
    padding: CELL_GAP / 2,
  },
  cellWrapFull: {
    width: '100%',
  },
  cell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.two + Spacing.one,
    paddingVertical: Spacing.two + Spacing.one,
    borderRadius: Spacing.two,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cellChecked: {
    borderColor: SETTINGS_ACCENT,
  },
  checkbox: {
    width: CHECKBOX_SIZE,
    height: CHECKBOX_SIZE,
    borderRadius: Spacing.one,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: SETTINGS_ACCENT,
  },
  checkMark: {
    color: '#ffffff',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: 700,
  },
  cellLabel: {
    flex: 1,
  },
  confirmButton: {
    alignSelf: 'center',
    minWidth: 160,
    alignItems: 'center',
    paddingVertical: Spacing.two + Spacing.one,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
  },
  confirmText: {
    color: '#ffffff',
    fontWeight: 700,
  },
});
