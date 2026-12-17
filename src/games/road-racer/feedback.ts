import { commonSounds, vibrate } from '@/feedback';

import { roadRacerSounds } from './sounds';
import type { RaceEvent } from './world';

// 게임 사건에 맞는 효과음과 진동 (시간·점수 갱신 사건은 소리 없음)
export function playRoadRacerFeedback(event: RaceEvent): void {
  switch (event.type) {
    case 'count':
      roadRacerSounds.play('count');
      break;
    case 'go':
      roadRacerSounds.play('go');
      vibrate('medium');
      break;
    case 'hit':
      if (event.kind === 'cone' || event.kind === 'tumbleweed') roadRacerSounds.play('hitCone');
      else if (event.kind === 'oil') roadRacerSounds.play('hitOil');
      else roadRacerSounds.play('hitTruck');
      vibrate(event.kind === 'truck' ? 'heavy' : 'medium');
      break;
    case 'bump':
      roadRacerSounds.play('bump');
      vibrate('light');
      break;
    case 'offRoad':
      roadRacerSounds.play('offRoad');
      break;
    case 'pad':
      roadRacerSounds.play('pad');
      vibrate('light');
      break;
    case 'can':
      roadRacerSounds.play('can');
      vibrate('selection');
      break;
    case 'boost':
      roadRacerSounds.play('boost');
      vibrate('success');
      break;
    case 'rank':
      // 순위가 올라갈 때만 (밀려날 때는 조용히)
      if (event.rank < event.previous) roadRacerSounds.play('overtake');
      break;
    case 'finish':
      if (event.rank <= 3) commonSounds.play('clear');
      else roadRacerSounds.play('finish');
      vibrate(event.rank <= 3 ? 'success' : 'medium');
      break;
  }
}
