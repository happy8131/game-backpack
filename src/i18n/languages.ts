import { en, type MessageKey, type Messages } from './locales/en';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { zhHant } from './locales/zh-Hant';

// 지원 언어 (SPEC.md: 한국어, 영어, 일본어, 중국어 번체)
export type AppLanguage = 'ko' | 'en' | 'ja' | 'zh-Hant';
// 설정에서 고르는 값: 기기 설정 따르기 또는 특정 언어
export type LanguageSetting = 'system' | AppLanguage;

export const APP_LANGUAGES: AppLanguage[] = ['ko', 'en', 'ja', 'zh-Hant'];
// 지원하지 않는 언어의 기기에서 쓸 기본 언어
export const DEFAULT_LANGUAGE: AppLanguage = 'en';

// 언어 이름은 화면 언어와 관계없이 항상 그 언어로 표시한다 (실수로 바꿔도 돌아오기 쉽게)
export const LANGUAGE_NATIVE_NAMES: Record<AppLanguage, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
  'zh-Hant': '繁體中文',
};

export const MESSAGES: Record<AppLanguage, Messages> = {
  ko,
  en,
  ja,
  'zh-Hant': zhHant,
};

// 기기 언어 정보 중 판단에 필요한 부분 (expo-localization의 Locale과 같은 이름)
export type DeviceLocale = {
  languageCode: string | null;
  languageScriptCode?: string | null;
  regionCode?: string | null;
  languageRegionCode?: string | null;
};

// 번체를 쓰는 지역 (스크립트 코드가 없을 때 지역으로 판단)
const TRADITIONAL_CHINESE_REGIONS = ['TW', 'HK', 'MO'];

function matchLanguage(locale: DeviceLocale): AppLanguage | null {
  switch (locale.languageCode) {
    case 'ko':
      return 'ko';
    case 'en':
      return 'en';
    case 'ja':
      return 'ja';
    case 'zh': {
      if (locale.languageScriptCode === 'Hant') return 'zh-Hant';
      if (locale.languageScriptCode === 'Hans') return null; // 간체는 지원하지 않음
      const region = locale.languageRegionCode ?? locale.regionCode;
      return region && TRADITIONAL_CHINESE_REGIONS.includes(region) ? 'zh-Hant' : null;
    }
    default:
      return null;
  }
}

// 기기의 선호 언어 목록을 순서대로 보고 처음 맞는 지원 언어를 고른다. 없으면 기본 언어(영어).
export function resolveDeviceLanguage(locales: readonly DeviceLocale[]): AppLanguage {
  for (const locale of locales) {
    const matched = matchLanguage(locale);
    if (matched) return matched;
  }
  return DEFAULT_LANGUAGE;
}

export function isLanguageSetting(value: string | null): value is LanguageSetting {
  return value === 'system' || APP_LANGUAGES.includes(value as AppLanguage);
}

export type TranslateParams = Record<string, string | number>;

// 문구를 찾아 {이름} 자리를 값으로 바꾼다. 해당 언어에 문구가 비어 있으면 영어로 대신한다.
export function translate(
  language: AppLanguage,
  key: MessageKey,
  params?: TranslateParams
): string {
  const template = MESSAGES[language][key] || MESSAGES[DEFAULT_LANGUAGE][key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match
  );
}

export type { MessageKey };
