import { ar } from './locales/ar';
import { en, type MessageKey, type Messages } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { id } from './locales/id';
import { it } from './locales/it';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { pt } from './locales/pt';
import { th } from './locales/th';
import { tr } from './locales/tr';
import { zhHant } from './locales/zh-Hant';

// 지원 언어 (SPEC.md 참고). 언어별 문구는 locales/<언어>.ts 파일 하나씩에 둔다.
export type AppLanguage =
  | 'ko'
  | 'en'
  | 'ja'
  | 'zh-Hant'
  | 'id'
  | 'ar'
  | 'fr'
  | 'tr'
  | 'it'
  | 'es'
  | 'pt'
  | 'th';
// 설정에서 고르는 값: 기기 설정 따르기 또는 특정 언어
export type LanguageSetting = 'system' | AppLanguage;

// 설정 화면에 보이는 순서
export const APP_LANGUAGES: AppLanguage[] = [
  'ko',
  'en',
  'ja',
  'zh-Hant',
  'id',
  'ar',
  'fr',
  'tr',
  'it',
  'es',
  'pt',
  'th',
];
// 지원하지 않는 언어의 기기에서 쓸 기본 언어
export const DEFAULT_LANGUAGE: AppLanguage = 'en';

// 언어 이름은 화면 언어와 관계없이 항상 그 언어로 표시한다 (실수로 바꿔도 돌아오기 쉽게)
export const LANGUAGE_NATIVE_NAMES: Record<AppLanguage, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
  'zh-Hant': '繁體中文',
  id: 'Bahasa Indonesia',
  ar: 'العربية',
  fr: 'Français',
  tr: 'Türkçe',
  it: 'Italiano',
  es: 'Español',
  pt: 'Português',
  th: 'ไทย',
};

// 오른쪽에서 왼쪽으로 쓰는 언어. 화면 배치는 그대로 두고 글자 방향만 바꾼다.
const RTL_LANGUAGES: readonly AppLanguage[] = ['ar'];

export function isRtlLanguage(language: AppLanguage): boolean {
  return RTL_LANGUAGES.includes(language);
}

export const MESSAGES: Record<AppLanguage, Messages> = {
  ko,
  en,
  ja,
  'zh-Hant': zhHant,
  id,
  ar,
  fr,
  tr,
  it,
  es,
  pt,
  th,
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

// 기기 언어 코드가 그대로 지원 언어가 되는 경우 (지역 구분 없이 한 파일로 처리)
const LANGUAGE_CODE_MAP: Record<string, AppLanguage> = {
  ko: 'ko',
  en: 'en',
  ja: 'ja',
  id: 'id',
  in: 'id', // 예전 안드로이드는 인도네시아어를 'in'으로 알려준다
  ar: 'ar',
  fr: 'fr',
  tr: 'tr',
  it: 'it',
  es: 'es',
  pt: 'pt', // 브라질·포르투갈 모두
  th: 'th',
};

function matchLanguage(locale: DeviceLocale): AppLanguage | null {
  switch (locale.languageCode) {
    case 'zh': {
      if (locale.languageScriptCode === 'Hant') return 'zh-Hant';
      if (locale.languageScriptCode === 'Hans') return null; // 간체는 지원하지 않음
      const region = locale.languageRegionCode ?? locale.regionCode;
      return region && TRADITIONAL_CHINESE_REGIONS.includes(region) ? 'zh-Hant' : null;
    }
    default:
      return locale.languageCode ? (LANGUAGE_CODE_MAP[locale.languageCode] ?? null) : null;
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
