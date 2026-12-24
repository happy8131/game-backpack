import { boxesOverlap, shrinkBox } from '../action/collision';
import { downPlayer } from './damage';
import { defeatEnemy } from './defeat';
import { enemyBox } from './enemies';
import { ENEMY_SPECS } from './enemy-specs';
import { ROLL_EXTEND, ROLL_HEIGHT, STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// 주인공과 적이 닿았을 때 (worklet): 위에서 밟기 → 잡고 튕김, 구르는 중 → 잡고 구르기 연장, 그 밖 → 맞음
// 말벌은 밟거나 굴러도 다친다 (코코넛으로만 잡음). 다시 시작 직후 무적 동안은 그냥 지나간다
export function resolveCombat(world: JungleWorld, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  if (world.invincible > 0) return;
  const player = world.player;
  const body = shrinkBox(playerBox(player, ROLL_HEIGHT), 2);
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) continue;
    const box = enemyBox(enemy);
    if (!boxesOverlap(body, box)) continue;
    const spec = ENEMY_SPECS[enemy.kind];
    const fromAbove = player.vy > 0 && prevBottom <= box.y + STOMP_TOLERANCE;
    if (fromAbove) {
      if (!spec.stompable) {
        downPlayer(world, 'hit', events);
        return;
      }
      defeatEnemy(world, enemy, player.facing, events);
      player.vy = -(jumpHeld ? STOMP_BOUNCE_HELD : STOMP_BOUNCE);
      player.rising = jumpHeld;
      player.onGround = false;
      continue;
    }
    if (player.rollTime > 0 && spec.rollable) {
      defeatEnemy(world, enemy, player.facing, events);
      player.rollTime += ROLL_EXTEND;
      continue;
    }
    downPlayer(world, 'hit', events);
    return;
  }
}
