import { commonSounds, vibrate } from '@/feedback';

import { skyShooterSounds } from './sounds';
import type { SkyShooterEvent } from './world';

// 게임 사건에 맞는 효과음과 진동 (발사는 너무 잦아서 진동 없이 소리만)
export function playSkyShooterFeedback(event: SkyShooterEvent): void {
  switch (event.type) {
    case 'start':
      commonSounds.play('tap');
      vibrate('selection');
      break;
    case 'shoot':
      skyShooterSounds.play('shoot');
      break;
    case 'kill':
      skyShooterSounds.play('explosion');
      vibrate('light');
      break;
    case 'eliteDown':
      skyShooterSounds.play('explosion');
      vibrate('medium');
      break;
    case 'bossWarning':
      skyShooterSounds.play('bossWarning');
      vibrate('warning');
      break;
    case 'bossRage':
      // 보스가 다음 단계로 (공격 방식이 바뀜)
      skyShooterSounds.play('explosion');
      vibrate('heavy');
      break;
    case 'bossPartDown':
      // 보스 부품 파괴 (모함형 포대, 분열형 조각)
      skyShooterSounds.play('explosion');
      vibrate('medium');
      break;
    case 'laserCharge':
      skyShooterSounds.play('laserCharge');
      break;
    case 'laserFire':
      skyShooterSounds.play('laserFire');
      vibrate('medium');
      break;
    case 'hit':
      skyShooterSounds.play('hit');
      vibrate('heavy');
      break;
    case 'powerUp':
      skyShooterSounds.play('powerUp');
      vibrate('light');
      break;
    case 'heal':
      skyShooterSounds.play('heal');
      vibrate('light');
      break;
    case 'specialReady':
      // 필살기 게이지가 다 참
      skyShooterSounds.play('specialReady');
      vibrate('selection');
      break;
    case 'special':
      skyShooterSounds.play('special');
      vibrate('heavy');
      break;
    case 'clear':
      skyShooterSounds.play('explosion');
      commonSounds.play('clear');
      vibrate('success');
      break;
    case 'fail':
      skyShooterSounds.play('explosion');
      commonSounds.play('fail');
      vibrate('error');
      break;
  }
}
