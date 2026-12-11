// 영어 (기본 언어). 다른 언어 파일은 이 파일과 같은 키를 모두 가져야 한다.
// {이름} 자리는 실행 중에 값으로 바뀐다.
export const en = {
  'app.backTitle': 'Backpack',

  'launcher.title': 'Game Backpack',
  'launcher.subtitle': 'Pick a game to play',
  'launcher.openSettings': 'Settings',

  'tier.free': 'Free',
  'tier.basic': 'Basic',
  'tier.premium': 'Premium',

  'gameCard.lockedLabel': '{title}, locked, available with {tier} or higher',
  'dev.tierSwitcher': '🛠 Dev tier',

  'trial.badge': 'Free trial · {days}d left',
  'trial.badgeLastDay': 'Free trial ends today',
  'trial.a11yDaysLeft': 'Free trial, days left: {days}',
  'trial.a11yLastDay': 'Free trial ends today',

  'game.fallbackTitle': 'Game',
  'game.notFound': 'Game not found',
  'game.checkingAccess': 'Checking access...',
  'game.locked': 'Available with a {tier} subscription or higher',
  'game.comingSoon': 'Coming soon',

  'games.ticTacToe.title': 'Tic-Tac-Toe',
  'games.ticTacToe.description': 'Get three in a row on a 3x3 grid to win',
  'games.memoryMatch.title': 'Memory Match',
  'games.memoryMatch.description': 'Flip two cards at a time and find matching pairs',
  'games.lightsOff.title': 'Lights Off',
  'games.lightsOff.description': 'Tap tiles to turn off every light',
  'games.runner.title': 'Runner',
  'games.runner.description': 'Dodge obstacles and run to the end',
  'games.skyShooter.title': 'Sky Shooter',
  'games.skyShooter.description': 'Dodge, shoot, and defeat the boss',
  'games.rpg.title': 'RPG',
  'games.rpg.description': 'A 2D adventure, the flagship Premium game',

  'ticTacToe.mode.ai': 'vs AI',
  'ticTacToe.mode.pvp': '2 Players',
  'ticTacToe.draw': 'Draw!',
  'ticTacToe.playerWins': '{player} wins!',
  'ticTacToe.youWin': 'You win! 🎉',
  'ticTacToe.aiWins': 'AI wins',
  'ticTacToe.playerTurn': "{player}'s turn",
  'ticTacToe.yourTurn': 'Your turn ({player})',
  'ticTacToe.aiThinking': 'AI is thinking...',
  'ticTacToe.restart': 'Play again',
  'ticTacToe.cellLabel': 'Row {row}, column {col}, {value}',
  'ticTacToe.emptyCell': 'empty',

  'memoryMatch.stage': 'Stage {number}',
  'memoryMatch.stageOptionWithStars': 'Stage {number}, {columns} by {rows}, best {stars} of 3 stars',
  'stages.starTotalLabel': 'Stars collected: {earned} of {max}',
  'memoryMatch.attempts': 'Tries: {count}',
  'memoryMatch.cleared': 'Cleared!',
  'memoryMatch.starsLabel': '{count} of 3 stars',
  'memoryMatch.restart': 'Play again',
  'memoryMatch.nextStage': 'Next stage',
  'memoryMatch.cardLabel': 'Row {row}, column {col}, {value}',
  'memoryMatch.hiddenCard': 'face-down card',
  'memoryMatch.timeLeft': '{seconds}s',
  'memoryMatch.timeLeftLabel': '{seconds} seconds left',
  'memoryMatch.timeUp': 'Time\'s up!',
  'memoryMatch.timeUpHint': 'Match all pairs before time runs out.',
  'memoryMatch.retry': 'Try again',
  'memoryMatch.stageLocked': 'Stage {number}, locked. Clear the previous stage first.',

  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.languageSystem': 'Use device setting',
  'settings.feedback': 'Sound & Vibration',
  'settings.soundEffects': 'Sound effects',
  'settings.music': 'Background music',
  'settings.haptics': 'Vibration',
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
