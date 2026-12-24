import type { JungleLevel } from './level';
import { ENEMY_POINTS, FRUIT_POINTS } from './physics';

// 만점 기준 점수: 과일을 다 줍고 적을 다 잡았을 때 (별은 이 점수 대비 비율로, ../score-stars.ts)
export function getJungleBaseScore(level: JungleLevel): number {
  return level.fruits.length * FRUIT_POINTS + level.enemies.length * ENEMY_POINTS;
}
