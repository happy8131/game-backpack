import { readStoredValue, removeStoredValue, writeStoredValue } from '@/storage';

import { TOURNAMENT_VERSION, type TournamentState } from './tournament-types';

// 진행 중인 대회는 기기에 저장해서 앱을 껐다 켜도 이어서 한다 (경기 도중에 나가면 그 경기는 처음부터)
const STORAGE_KEY = 'tennis.tournament';

export function loadTournament(): TournamentState | null {
  const saved = readStoredValue(STORAGE_KEY);
  if (!saved) return null;
  try {
    const state = JSON.parse(saved) as TournamentState;
    return state.version === TOURNAMENT_VERSION && Array.isArray(state.players) && Array.isArray(state.groups) ? state : null;
  } catch {
    return null;
  }
}

export function saveTournament(state: TournamentState | null): void {
  // 저장에 실패해도 이번 실행에서는 그대로 진행한다
  if (state) writeStoredValue(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  else removeStoredValue(STORAGE_KEY).catch(() => {});
}
