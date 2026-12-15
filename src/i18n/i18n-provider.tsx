import { useLocales } from 'expo-localization';
import { createContext, useContext, useState, type ReactNode } from 'react';

import { readStoredValue, writeStoredValue } from '@/storage';

import {
  isLanguageSetting,
  isRtlLanguage,
  resolveDeviceLanguage,
  translate,
  type AppLanguage,
  type LanguageSetting,
  type MessageKey,
  type TranslateParams,
} from './languages';

const LANGUAGE_SETTING_KEY = 'settings.language';

type I18nContextValue = {
  // 실제로 화면에 쓰는 언어
  language: AppLanguage;
  // 설정에서 고른 값 (기기 설정 따르기 포함)
  languageSetting: LanguageSetting;
  setLanguageSetting: (setting: LanguageSetting) => void;
  t: (key: MessageKey, params?: TranslateParams) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

// 저장된 언어 설정을 읽는다. 없거나 잘못된 값이면 기기 설정 따르기.
function readLanguageSetting(): LanguageSetting {
  const stored = readStoredValue(LANGUAGE_SETTING_KEY);
  return isLanguageSetting(stored) ? stored : 'system';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  // 기기 언어가 바뀌면 다시 그려진다
  const deviceLocales = useLocales();
  // 화면을 처음 그리기 전에 저장된 설정을 동기로 읽어서, 다른 언어가 잠깐 보이지 않게 한다
  const [languageSetting, setSetting] = useState<LanguageSetting>(readLanguageSetting);

  const language =
    languageSetting === 'system' ? resolveDeviceLanguage(deviceLocales) : languageSetting;

  const setLanguageSetting = (setting: LanguageSetting) => {
    setSetting(setting);
    writeStoredValue(LANGUAGE_SETTING_KEY, setting).catch(() => {
      // 저장에 실패해도 이번 실행 동안은 고른 언어로 보인다
    });
  };

  const value: I18nContextValue = {
    language,
    languageSetting,
    setLanguageSetting,
    t: (key, params) => translate(language, key, params),
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// 지금 언어가 오른쪽에서 왼쪽으로 쓰는 언어인지. 공통 글자 부품에서 쓰므로 Provider 밖이어도 오류 없이 false.
export function useIsRtl(): boolean {
  const context = useContext(I18nContext);
  return context ? isRtlLanguage(context.language) : false;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n은 I18nProvider 안에서만 쓸 수 있습니다.');
  }
  return context;
}
