import { useSyncExternalStore } from 'react';

import { readStoredValue, writeStoredValue } from '@/storage';

// 효과음, 배경음, 진동 켜기/끄기. 기기에 저장하고 기본값은 모두 켬.
export type FeedbackSettings = {
  soundEffects: boolean;
  music: boolean;
  haptics: boolean;
};

export type FeedbackSettingKey = keyof FeedbackSettings;

const STORAGE_KEYS: Record<FeedbackSettingKey, string> = {
  soundEffects: 'settings.soundEffects',
  music: 'settings.music',
  haptics: 'settings.haptics',
};

function readSetting(key: FeedbackSettingKey): boolean {
  // 저장된 값이 없거나 이상하면 켬으로 본다
  return readStoredValue(STORAGE_KEYS[key]) !== 'off';
}

let current: FeedbackSettings | null = null;
const listeners = new Set<() => void>();

// 처음 쓸 때 기기 저장소에서 동기로 읽는다 (게임이 소리를 내기 전에 설정이 정해져 있어야 함)
export function getFeedbackSettings(): FeedbackSettings {
  if (!current) {
    current = {
      soundEffects: readSetting('soundEffects'),
      music: readSetting('music'),
      haptics: readSetting('haptics'),
    };
  }
  return current;
}

export function setFeedbackSetting(key: FeedbackSettingKey, value: boolean): void {
  current = { ...getFeedbackSettings(), [key]: value };
  listeners.forEach((listener) => listener());
  writeStoredValue(STORAGE_KEYS[key], value ? 'on' : 'off').catch(() => {
    // 저장에 실패해도 이번 실행 동안은 바꾼 값으로 동작한다
  });
}

export function subscribeFeedbackSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 설정 화면처럼 값이 바뀌면 다시 그려야 하는 곳에서 쓴다
export function useFeedbackSettings(): FeedbackSettings {
  return useSyncExternalStore(subscribeFeedbackSettings, getFeedbackSettings, getFeedbackSettings);
}
