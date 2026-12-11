import type { Messages } from './en';

// 일본어 (초안, 출시 전 원어민 검수 필요)
export const ja: Messages = {
  'app.backTitle': 'バックパック',

  'launcher.title': 'ゲームバックパック',
  'launcher.subtitle': '遊びたいゲームを選んでください',
  'launcher.openSettings': '設定',

  'tier.free': '無料',
  'tier.basic': 'ベーシック',
  'tier.premium': 'プレミアム',

  'gameCard.lockedLabel': '{title}、ロック中、{tier}以上で利用可能',
  'dev.tierSwitcher': '🛠 開発用プラン',

  'trial.badge': '無料体験 残り{days}日',
  'trial.badgeLastDay': '無料体験 本日まで',
  'trial.a11yDaysLeft': '無料体験、残り{days}日',
  'trial.a11yLastDay': '無料体験は本日で終了',

  'game.fallbackTitle': 'ゲーム',
  'game.notFound': 'ゲームが見つかりません',
  'game.checkingAccess': '利用権限を確認しています...',
  'game.locked': '{tier}以上のサブスクリプションで遊べます',
  'game.comingSoon': '準備中のゲームです',

  'games.ticTacToe.title': '三目並べ',
  'games.ticTacToe.description': '3x3のマスで先に一列そろえたら勝ち',
  'games.memoryMatch.title': '神経衰弱',
  'games.memoryMatch.description': 'カードを2枚ずつめくって同じ絵をそろえよう',
  'games.lightsOff.title': 'ライトオフ',
  'games.lightsOff.description': 'マスを押してすべてのライトを消そう',
  'games.runner.title': 'ランナー',
  'games.runner.description': '障害物をよけてゴールまで走ろう',
  'games.skyShooter.title': 'スカイシューター',
  'games.skyShooter.description': '敵をよけて撃ち、ボスを倒そう',
  'games.rpg.title': 'RPG',
  'games.rpg.description': 'プレミアムの看板2Dアドベンチャー',

  'ticTacToe.mode.ai': 'AI対戦',
  'ticTacToe.mode.pvp': '2人対戦',
  'ticTacToe.draw': '引き分け!',
  'ticTacToe.playerWins': '{player}の勝ち!',
  'ticTacToe.youWin': 'あなたの勝ち! 🎉',
  'ticTacToe.aiWins': 'AIの勝ち',
  'ticTacToe.playerTurn': '{player}の番',
  'ticTacToe.yourTurn': 'あなたの番 ({player})',
  'ticTacToe.aiThinking': 'AIが考えています...',
  'ticTacToe.restart': 'もう一度',
  'ticTacToe.cellLabel': '{row}行{col}列、{value}',
  'ticTacToe.emptyCell': '空き',

  'settings.title': '設定',
  'settings.language': '言語',
  'settings.languageSystem': '端末の設定に従う',
  'settings.feedback': 'サウンドと振動',
  'settings.soundEffects': '効果音',
  'settings.music': 'BGM',
  'settings.haptics': '振動',
};
