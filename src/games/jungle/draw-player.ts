import type { DrawContext } from '../action/drawing';
import { drawHero, drawHeroBall, type HeroPose } from './draw-heroes';
import { drawRide } from './draw-rides';
import { HERO_SPECS } from './heroes';
import { PLAYER_HEIGHT, ROLL_HEIGHT } from './physics';
import { RIDE_SEAT } from './ride-specs';
import type { JungleWorld } from './world';

// 앞에서 조종하는 주인공 (코드 그림, 19-3d에서 그림으로 바꿈)
// 걸을 때 다리가 번갈아, 구를 때는 공처럼 돈다, 탔으면 동물 등 위에, 대포 안에서는 안 보인다

function currentPose(world: JungleWorld): HeroPose {
  'worklet';
  const player = world.player;
  const moving = Math.abs(player.vx) > 10 && player.onGround && world.ride < 0;
  const carrying = player.carrying >= 0;
  const overhead = HERO_SPECS[world.hero].carryOverhead;
  return {
    swing: moving ? Math.sin(player.walkCycle * 0.12) * 4 : 0,
    armsUp: (carrying && overhead) || player.mode === 'vine',
    armsFront: carrying && !overhead,
    gliding: player.gliding,
  };
}

function drawBody(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const player = world.player;
  if (world.ride >= 0) {
    const animal = world.animals[world.ride];
    drawRide(ctx, animal.kind, player.x, player.y, player.facing, player.walkCycle, Math.abs(player.vx) > 10 && player.onGround);
    drawHero(ctx, world.hero, player.x - player.facing * 2, player.y - RIDE_SEAT, player.facing, {
      swing: 0,
      armsUp: false,
      armsFront: false,
      gliding: false,
    });
    return;
  }
  if (player.rollTime > 0) {
    drawHeroBall(ctx, world.hero, player.x, player.y, player.x / (ROLL_HEIGHT / 2));
    return;
  }
  if (player.mode === 'launched') {
    // 대포로 날아갈 때는 공처럼 빙글빙글
    drawHeroBall(ctx, world.hero, player.x, player.y - PLAYER_HEIGHT / 2 + ROLL_HEIGHT / 2, world.time * 25);
    return;
  }
  drawHero(ctx, world.hero, player.x, player.y, player.facing, currentPose(world));
}

export function drawPlayer(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const player = world.player;
  if (player.mode === 'cannon') return;
  // 다시 시작 직후·교대 직후 무적 동안 깜빡인다
  if (world.invincible > 0 && Math.floor(world.time * 12) % 2 === 0) return;
  // 쓰러진 뒤 목숨이 다 떨어져 실패(failed)로 넘어가도 쓰러진 모습 그대로.
  // 물·구덩이는 화면 밖까지 떨어지는 모습을 그리고, 실패로 넘어가면 안 그린다
  const fallen = world.phase === 'down' || world.phase === 'failed';
  if (world.phase === 'failed' && world.downReason === 'pit') return;
  if (fallen && world.downReason === 'hit') {
    // 맞아서 뒤집혀 떨어지는 모습
    ctx.canvas.save();
    ctx.canvas.rotate(180, player.x, player.y - PLAYER_HEIGHT / 2);
    drawHero(ctx, world.hero, player.x, player.y, player.facing, { swing: 0, armsUp: false, armsFront: false, gliding: false });
    ctx.canvas.restore();
    return;
  }
  drawBody(ctx, world);
}
