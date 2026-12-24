import { spawnBurst } from '../action/particles';
import { ENEMY_POINTS } from './physics';
import type { JungleEnemy, JungleEvent, JungleWorld } from './world';

// 적 쓰러뜨리기 (worklet): 점수, 튕겨 날아가는 모습, 별 조각
export function defeatEnemy(world: JungleWorld, enemy: JungleEnemy, direction: number, events: JungleEvent[]): void {
  'worklet';
  if (!enemy.alive) return;
  enemy.alive = false;
  enemy.defeatTime = 0;
  enemy.vx = direction * 120;
  enemy.vy = -320;
  world.score += ENEMY_POINTS;
  spawnBurst(world.particles, {
    x: enemy.x,
    y: enemy.y - 10,
    count: 8,
    colors: ['#ffd23f', '#ffffff', '#ff9f1c'],
    speed: 160,
    upward: false,
    size: 3,
    life: 0.35,
    gravity: false,
  });
  events.push({ type: 'defeat', score: world.score });
}
