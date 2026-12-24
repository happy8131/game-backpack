import type { JungleLevel } from './level';
import { ENEMY_POINTS, FRUIT_POINTS } from './physics';

// 코스 과일 수 (큰 송이는 FRUIT_BUNCH_VALUE개로)
export function countFruits(level: JungleLevel): number {
  return level.fruits.reduce((sum, fruit) => sum + (fruit.value ?? 1), 0);
}

// 만점 기준 점수: 과일을 다 줍고 적을 다 잡았을 때 (별은 이 점수 대비 비율로, ../score-stars.ts)
export function getJungleBaseScore(level: JungleLevel): number {
  return countFruits(level) * FRUIT_POINTS + level.enemies.length * ENEMY_POINTS;
}
