import type { JungleLevel } from './level';
import { ENEMY_POINTS, FRUIT_POINTS } from './physics';

// 코스 과일 수 (큰 송이는 FRUIT_BUNCH_VALUE개로)
export function countFruits(level: JungleLevel): number {
  return level.fruits.reduce((sum, fruit) => sum + (fruit.value ?? 1), 0);
}

// 걸어 나가는 비밀의 방 과일은 덤이라 만점 기준에 넣지 않는다 (못 찾아도 별이 깎이지 않게)
function countSecretFruits(level: JungleLevel): number {
  const rooms = (level.bonusRooms ?? []).filter((room) => room.exit !== undefined);
  return level.fruits
    .filter((fruit) => rooms.some((room) => fruit.x >= room.x && fruit.x <= room.x + (room.width ?? 0)))
    .reduce((sum, fruit) => sum + (fruit.value ?? 1), 0);
}

// 만점 기준 점수: 과일을 다 줍고 (못 잡는 파수꾼을 뺀) 적을 다 잡았을 때 (별은 이 점수 대비 비율로, ../score-stars.ts)
export function getJungleBaseScore(level: JungleLevel): number {
  return (countFruits(level) - countSecretFruits(level)) * FRUIT_POINTS + level.enemies.filter((enemy) => enemy.kind !== 'guard').length * ENEMY_POINTS;
}
