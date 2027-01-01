import { boxesOverlap, shrinkBox } from '../action/collision';
import { hurtPlayer } from './damage';
import { defeatEnemy, ramEnemy } from './defeat';
import { enemyBox } from './enemies';
import { ENEMY_SPECS } from './enemy-specs';
import { guardHarmless } from './guard';
import { HERO_SPECS } from './heroes';
import { addStompImpact } from './impacts';
import { BOUNCE_GRACE, ROLL_EXTEND, STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { RIDE_SPECS } from './ride-specs';
import { hidingInBlast } from './room-blast';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// 주인공과 적이 닿았을 때 (worklet)
// - 대포로 날아가는 중: 닿은 적은 다 잡는다
// - 탔을 때: 위에서 밟으면 말벌까지 다 잡는다 (2027-01-01 사용자 요청). 멧돼지는 옆으로 부딪혀도 땅 적을 잡는다. 말벌에 옆·아래로 닿으면 맞음
// - 걸어 다닐 때: 위에서 밟기 → 잡고 튕김 (날다람쥐는 투구 쓴 적을 밟으면 튕기기만), 구르는 중 → 잡고 구르기 연장, 그 밖 → 맞음
// 걸어 다닐 때 말벌은 밟거나 굴러도 다친다 (코코넛으로 잡음). 무적 동안은 그냥 지나간다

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
  if (player.mode === 'cannon' || hidingInBlast(world)) return;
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
    // 파수꾼: 잠들었으면 그냥 지나가고, 깨어 있으면 무엇을 해도 다친다
    if (enemy.kind === 'guard') {
      if (launched || guardHarmless(world, enemy)) continue;
      hurtPlayer(world, events);
      return;
    }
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
        ramEnemy(world, enemy, events);
        continue;
      }
      if (world.grace > 0) continue;
      hurtPlayer(world, events);
      return;
    }
    if (rideKind !== null) {
      if (fromAbove) {
        defeatEnemy(world, enemy, player.facing, events);
        addStompImpact(world, enemy.x, box.y);
        bounce(world, jumpHeld);
        continue;
      }
      if (spec.flying && !spec.stompable) {
        hurtPlayer(world, events);
        return;
      }
      if (RIDE_SPECS[rideKind].rams) {
        ramEnemy(world, enemy, events);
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
      addStompImpact(world, enemy.x, box.y);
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
