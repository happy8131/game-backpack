import type { useI18n } from '@/i18n';

import { HUMAN_PLAYER, type Mode } from './constants';
import type { GameStatus } from './logic';

type Translate = ReturnType<typeof useI18n>['t'];

// 보드 위에 보여 줄 상태 문구 (차례, 승리, 무승부)
export function getStatusMessage(status: GameStatus, mode: Mode, t: Translate): string {
  if (status.kind === 'draw') return t('ticTacToe.draw');
  if (status.kind === 'win') {
    if (mode === 'pvp') return t('ticTacToe.playerWins', { player: status.winner });
    return status.winner === HUMAN_PLAYER ? t('ticTacToe.youWin') : t('ticTacToe.aiWins');
  }
  if (mode === 'pvp') return t('ticTacToe.playerTurn', { player: status.next });
  return status.next === HUMAN_PLAYER
    ? t('ticTacToe.yourTurn', { player: HUMAN_PLAYER })
    : t('ticTacToe.aiThinking');
}
