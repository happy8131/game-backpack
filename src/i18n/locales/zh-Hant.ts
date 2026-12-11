import type { Messages } from './en';

// 중국어 번체 (대만·홍콩, 초안, 출시 전 원어민 검수 필요)
export const zhHant: Messages = {
  'app.backTitle': '背包',

  'launcher.title': '遊戲背包',
  'launcher.subtitle': '選擇想玩的遊戲',
  'launcher.openSettings': '設定',

  'tier.free': '免費',
  'tier.basic': '基本版',
  'tier.premium': '進階版',

  'gameCard.lockedLabel': '{title}，已鎖定，{tier}以上可使用',
  'dev.tierSwitcher': '🛠 開發用方案',

  'trial.badge': '免費試用 剩{days}天',
  'trial.badgeLastDay': '免費試用 今天結束',
  'trial.a11yDaysLeft': '免費試用，剩餘{days}天',
  'trial.a11yLastDay': '免費試用今天結束',

  'game.fallbackTitle': '遊戲',
  'game.notFound': '找不到遊戲',
  'game.checkingAccess': '正在確認使用權限...',
  'game.locked': '訂閱{tier}以上即可遊玩',
  'game.comingSoon': '遊戲準備中',

  'games.ticTacToe.title': '井字遊戲',
  'games.ticTacToe.description': '在3x3格子中先連成一線就獲勝',
  'games.memoryMatch.title': '翻牌配對',
  'games.memoryMatch.description': '每次翻開兩張牌，找出相同的圖案',
  'games.lightsOff.title': '關燈',
  'games.lightsOff.description': '點擊格子，把燈全部關掉',
  'games.runner.title': '跑酷',
  'games.runner.description': '閃避障礙物，跑到終點',
  'games.skyShooter.title': '空戰射擊',
  'games.skyShooter.description': '閃避、射擊，打倒頭目',
  'games.rpg.title': 'RPG',
  'games.rpg.description': '進階版招牌2D冒險',

  'ticTacToe.mode.ai': '對戰AI',
  'ticTacToe.mode.pvp': '雙人對戰',
  'ticTacToe.draw': '平手！',
  'ticTacToe.playerWins': '{player} 獲勝！',
  'ticTacToe.youWin': '你贏了！🎉',
  'ticTacToe.aiWins': 'AI獲勝',
  'ticTacToe.playerTurn': '輪到 {player}',
  'ticTacToe.yourTurn': '輪到你（{player}）',
  'ticTacToe.aiThinking': 'AI思考中...',
  'ticTacToe.restart': '再玩一次',
  'ticTacToe.cellLabel': '格子 {row}-{col}，{value}',
  'ticTacToe.emptyCell': '空格',

  'settings.title': '設定',
  'settings.language': '語言',
  'settings.languageSystem': '跟隨裝置設定',
  'settings.feedback': '音效與震動',
  'settings.soundEffects': '音效',
  'settings.music': '背景音樂',
  'settings.haptics': '震動',
};
