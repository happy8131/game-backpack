import { clearImpacts } from './impacts';
import { resetBoulders } from './boulders';
import { resetBoxes } from './boxes';
import { resetClimbs } from './climbs';
import { GRAVITY, MAX_FALL_SPEED, RESPAWN_INVINCIBLE, WATER_SINK_SPEED } from './physics';
import { resetSnowballs } from './snowballs';
import { recordTrail, resetTeam } from './team';
import { resetThorns } from './thorns';
import { placePlayer, pushTeam, type JungleEvent, type JungleWorld } from './world';

// 쓰러진 뒤 다시 시작 (worklet): 잠시 뒤 마지막 깃발에서 곰 혼자 다시, 목숨이 없으면 게임 오버.
// damage.ts와 나눠 둔 까닭 (2026-12-28): 가시 공·눈덩이·바위가 damage.ts의 hurtPlayer를 부르는데,
// damage.ts가 그 파일들의 reset 함수를 부르면 파일끼리 고리가 생겨 아이폰에서 hurtPlayer가 빈 값이 되어 앱이 꺼졌다

// 깨지거나 던진 코코넛을 처음 자리로 돌려 둔다 (다시 할 때 꼭 필요한 코코넛이 없어지지 않게)
function resetCoconuts(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state === 'idle') continue;
    coconut.state = 'idle';
    coconut.x = coconut.homeX;
    coconut.y = coconut.homeY;
    coconut.vx = 0;
    coconut.vy = 0;
    coconut.kills = 0;
  }
}

export function stepDown(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  world.downTime -= dt;
  if (world.downReason === 'hit') {
    player.vy += 1600 * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
  } else {
    // 구덩이: 화면 아래로 끝까지 떨어진다. 폭포 월드 물에서는 천천히 가라앉는다. 짝도 뒤따라 떨어진다
    player.vy = world.level.theme === 'waterfall' ? WATER_SINK_SPEED : Math.min(MAX_FALL_SPEED, player.vy + GRAVITY * dt);
    player.y += player.vy * dt;
    recordTrail(world);
  }
  if (world.downTime > 0) return;
  if (world.lives <= 0) {
    world.phase = 'failed';
    events.push({ type: 'fail', reason: world.downReason });
    return;
  }
  resetCoconuts(world);
  resetBoxes(world);
  resetBoulders(world);
  world.firefly = false;
  world.floatRide = -1;
  world.waves = [];
  resetClimbs(world);
  world.pickups = [];
  clearImpacts(world);
  resetThorns(world);
  resetSnowballs(world);
  resetTeam(world);
  placePlayer(world, world.checkpointX);
  world.invincible = RESPAWN_INVINCIBLE;
  world.phase = 'running';
  events.push({ type: 'respawn' });
  pushTeam(world, events);
}
