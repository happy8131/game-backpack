import { boxesOverlap, shrinkBox } from '../action/collision';
import { hurtPlayer } from './damage';
import { defeatEnemy } from './defeat';
import { enemyBox } from './enemies';
import { ENEMY_SPECS } from './enemy-specs';
import { HERO_SPECS } from './heroes';
import { BOUNCE_GRACE, ROLL_EXTEND, STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { RIDE_SPECS } from './ride-specs';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// 주인공과 적이 닿았을 때 (worklet)
// - 대포로 날아가는 중: 닿은 적은 다 잡는다
// - 탔을 때: 말벌은 못 잡음(맞음). 위에서 밟으면 잡고, 멧돼지는 옆으로 부딪혀도 잡는다
// - 걸어 다닐 때: 위에서 밟기 → 잡고 튕김 (날다람쥐는 투구 쓴 적을 밟으면 튕기기만), 구르는 중 → 잡고 구르기 연장, 그 밖 → 맞음
// 말벌은 밟거나 굴러도 다친다 (코코넛으로만 잡음). 무적 동안은 그냥 지나간다

function bounce(world: JungleWorld, jumpHeld: boolean): void {
  'worklet';
  const player = world.player;
  player.vy = -(jumpHeld ? STOMP_BOUNCE_HELD : STOMP_BOUNCE);
  player.rising = jumpHeld;
  player.onGround = false;
}

export function resolveCombat(world: JungleWorld, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.mode === 'cannon') return;
  const launched = player.mode === 'launched';
  if (world.invincible > 0 && !launched) return;
  // 굴러가는 바위에 올라탄 동안은 무적 (닿은 적은 바위가 잡는다)
  if (world.boulderRide >= 0) return;
  const body = shrinkBox(playerBox(world), 2);
  const rideKind = world.ride >= 0 ? world.animals[world.ride].kind : null;
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) continue;
    const box = enemyBox(enemy);
    if (!boxesOverlap(body, box)) continue;
    if (launched) {
      defeatEnemy(world, enemy, player.facing, events);
      continue;
    }
    const spec = ENEMY_SPECS[enemy.kind];
    if (world.grace > 0 && spec.armored) continue;
    const fromAbove = player.vy > 0 && prevBottom <= box.y + STOMP_TOLERANCE;
    // 몸을 만 천산갑 (19-3c2): 밟으면 튕기기만, 구르거나 옆으로 닿으면 다침 (멧돼지는 들이받아 잡음, 코코넛으로 잡음)
    if (enemy.kind === 'pangolin' && enemy.action > 0) {
      if (fromAbove) {
        bounce(world, jumpHeld);
        world.grace = BOUNCE_GRACE;
        events.push({ type: 'bounce' });
        continue;
      }
      if (rideKind !== null && RIDE_SPECS[rideKind].rams) {
        defeatEnemy(world, enemy, player.facing, events);
        continue;
      }
      if (world.grace > 0) continue;
      hurtPlayer(world, events);
      return;
    }
    if (rideKind !== null) {
      if (spec.flying && !spec.stompable) {
        hurtPlayer(world, events);
        return;
      }
      if (fromAbove) {
        defeatEnemy(world, enemy, player.facing, events);
        bounce(world, jumpHeld);
        continue;
      }
      if (RIDE_SPECS[rideKind].rams) {
        defeatEnemy(world, enemy, player.facing, events);
        continue;
      }
      hurtPlayer(world, events);
      return;
    }
    if (fromAbove) {
      if (!spec.stompable) {
        hurtPlayer(world, events);
        return;
      }
      if (spec.armored && !HERO_SPECS[world.hero].heavy) {
        // 날다람쥐는 가벼워서 투구에 튕기기만 한다
        bounce(world, jumpHeld);
        world.grace = BOUNCE_GRACE;
        events.push({ type: 'bounce' });
        continue;
      }
      defeatEnemy(world, enemy, player.facing, events);
      bounce(world, jumpHeld);
      continue;
    }
    if (player.rollTime > 0 && spec.rollable) {
      defeatEnemy(world, enemy, player.facing, events);
      player.rollTime += ROLL_EXTEND;
      continue;
    }
    hurtPlayer(world, events);
    return;
  }
}
