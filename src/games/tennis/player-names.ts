import { MY_ID } from './tournament-groups';
import type { TournamentState } from './tournament-types';

// 선수 id → 화면 이름 (나는 계정 이름 또는 "손님")
export function playerName(state: TournamentState, id: string, myName: string): string {
  if (id === MY_ID) return myName;
  return state.players.find((player) => player.id === id)?.name ?? '?';
}
