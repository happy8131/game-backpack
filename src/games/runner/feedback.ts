import { commonSounds, vibrate } from '@/feedback';

import { runnerSounds } from './sounds';
import type { RunnerEvent } from './world';

// 게임 사건에 맞는 효과음과 진동
export function playRunnerFeedback(event: RunnerEvent): void {
  switch (event.type) {
    case 'start':
      commonSounds.play('tap');
      vibrate('selection');
      break;
    case 'jump':
      runnerSounds.play('jump');
      vibrate('selection');
      break;
    case 'spring':
      runnerSounds.play('spring');
      vibrate('light');
      break;
    case 'coin':
      // 자주 나므로 진동 없이 소리만
      runnerSounds.play('coin');
      break;
    case 'down':
      runnerSounds.play(event.reason === 'water' ? 'splash' : 'hit');
      vibrate('heavy');
      break;
    case 'checkpoint':
      runnerSounds.play('spring');
      vibrate('light');
      break;
    case 'throw':
      runnerSounds.play('throw');
      vibrate('selection');
      break;
    case 'smash':
      runnerSounds.play('defeat');
      vibrate('light');
      break;
    case 'giftOpen':
      runnerSounds.play('coin');
      vibrate('light');
      break;
    case 'bike':
      runnerSounds.play('item');
      vibrate('success');
      break;
    case 'batWarn':
      // 박쥐가 뒤에서 온다: 찍찍 소리와 짧은 진동
      runnerSounds.play('batWarn');
      vibrate('light');
      break;
    case 'bossNear':
      // 보스 방 앞 경고: 둥둥 북소리
      runnerSounds.play('bossAppear');
      vibrate('medium');
      break;
    case 'bossAppear':
      vibrate('heavy');
      break;
    case 'bossIntro':
      runnerSounds.play('stumble');
      vibrate('heavy');
      break;
    case 'bossFight':
      commonSounds.play('tap');
      break;
    case 'bossHit':
      runnerSounds.play('bossHit');
      vibrate('light');
      break;
    case 'bossDefeated':
      runnerSounds.play('bossDefeat');
      vibrate('success');
      break;
    case 'enemyHit':
      runnerSounds.play('bossHit');
      vibrate('light');
      break;
    case 'stumble':
      runnerSounds.play('stumble');
      vibrate('medium');
      break;
    case 'shoes':
      runnerSounds.play('item');
      vibrate('success');
      break;
    case 'shoesEnd':
      commonSounds.play('tap');
      break;
    case 'bikeLost':
      runnerSounds.play('hit');
      vibrate('heavy');
      break;
    case 'respawn':
      commonSounds.play('tap');
      break;
    case 'clear':
      commonSounds.play('clear');
      vibrate('success');
      break;
    case 'fail':
      runnerSounds.play(event.reason === 'water' ? 'splash' : 'hit');
      commonSounds.play('fail');
      vibrate('error');
      break;
  }
}
