import { commonSounds, vibrate } from '@/feedback';

import { AI_PLAYER, type Mode } from './constants';
import type { GameStatus, Player } from './logic';
import { ticTacToeSounds } from './sounds';

// 수를 놓을 때 소리와 진동 (X와 O는 음 높이가 다르다)
export function playPlaceFeedback(player: Player, mode: Mode): void {
  ticTacToeSounds.play(player === 'X' ? 'placeX' : 'placeO');
  // AI가 둘 때는 더 가볍게 알린다
  vibrate(mode === 'ai' && player === AI_PLAYER ? 'light' : 'selection');
}

// 게임이 끝났을 때 소리와 진동: 이김(2인 대전은 누가 이겨도) / AI에게 짐 / 무승부
export function playResultFeedback(status: GameStatus, mode: Mode): void {
  if (status.kind === 'playing') return;
  if (status.kind === 'draw') {
    ticTacToeSounds.play('draw');
    vibrate('warning');
    return;
  }
  if (mode === 'ai' && status.winner === AI_PLAYER) {
    commonSounds.play('fail');
    vibrate('error');
    return;
  }
  commonSounds.play('clear');
  vibrate('success');
}
