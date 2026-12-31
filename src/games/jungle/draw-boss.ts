import { ClipOp } from '@shopify/react-native-skia';
import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { BURROW_SECONDS, isMoleAngry, RUMBLE_SECONDS } from './boss-mole';
import { turtleHeadBox, TURTLE_HEAD_BASE, TURTLE_WINDUP_SECONDS } from './boss-turtle';
import { drawCrown, drawSteam } from './draw-lair';
import { JUNGLE_WORLD_SIZE } from './physics';
import { drawPoseSprite, flapFrame, SPRITE_POSES, walkFrame } from './sprite-poses';
import type { JungleSpriteName, JungleSprites } from './sprites';
import type { JungleBoss, JungleWorld } from './world';

// 보스 그림 (2026-12-30 19-3d ②). 상태마다 동작 그림을 고르고, 쓰러지면 뒤집혀 떨어진다

// 걷기 한 칸에 가는 거리 (작을수록 발이 빠름). 거북은 그림에서 디딘 발이 움직이는 거리와 같다
const MOLE_STRIDE = 16;
const TURTLE_STRIDE = 7.8;
// 1초에 날갯짓 그림이 바뀌는 횟수
const BAT_FLAPS = 8;
const QUEEN_FLAPS = 20;
// 거북이 물 때 몸을 앞으로 내미는 거리 (부리 끝이 무는 판정에 닿게), 걸을 때 제자리로 돌아오는 시간
const TURTLE_LUNGE = 14;
const TURTLE_LUNGE_REACH = 48;
const TURTLE_RETURN_SECONDS = 0.2;

// 지금 보여 줄 동작 그림
function bossPose(boss: JungleBoss, time: number): JungleSpriteName {
  'worklet';
  switch (boss.kind) {
    case 'mole':
      if (boss.state === 'burrow') return 'boss-mole-mound';
      if (boss.state === 'charge') return `boss-mole-${isMoleAngry(boss) ? 'red-' : ''}walk${walkFrame(boss.x, MOLE_STRIDE)}`;
      if (boss.state === 'defeated') return 'boss-mole-bare';
      if (boss.state === 'laugh') return 'boss-mole-laugh';
      if (boss.state === 'hurt') return 'boss-mole-hurt';
      return isMoleAngry(boss) ? 'boss-mole-red-idle' : 'boss-mole-idle';
    case 'bat':
      if (boss.state === 'wait') return 'boss-bat-hang';
      if (boss.state === 'swoop') return 'boss-bat-swoop';
      if (boss.state === 'fall' || boss.state === 'stunned' || boss.state === 'defeated') return 'boss-bat-stunned';
      return `boss-bat-fly${flapFrame(time, BAT_FLAPS)}`;
    case 'turtle':
      if (boss.state === 'walk') return `boss-turtle-walk${walkFrame(boss.x, TURTLE_STRIDE)}`;
      if (boss.state === 'bite') return boss.time < TURTLE_WINDUP_SECONDS ? 'boss-turtle-windup' : 'boss-turtle-bite';
      if (boss.state === 'stuck') return 'boss-turtle-stuck';
      return boss.state === 'hurt' || boss.state === 'defeated' ? 'boss-turtle-hurt' : 'boss-turtle-idle';
    case 'queen':
      if (boss.state === 'swoop') return 'boss-queen-swoop';
      if (boss.state === 'hurt' || boss.state === 'defeated') return 'boss-queen-hurt';
      return `boss-queen-fly${flapFrame(time, QUEEN_FLAPS)}`;
  }
}

// 거북이 앞으로 내민 거리: 물 때 목을 따라 나갔다가, 다시 걸을 때 돌아온다
function turtleLunge(boss: JungleBoss): number {
  'worklet';
  if (boss.state === 'stuck' || boss.state === 'hurt') return TURTLE_LUNGE;
  if (boss.state === 'walk') return TURTLE_LUNGE * Math.max(0, 1 - boss.time / TURTLE_RETURN_SECONDS);
  if (boss.state !== 'bite') return 0;
  const head = turtleHeadBox(boss);
  const reach = (head.x + head.width / 2 - boss.x) * boss.facing - TURTLE_HEAD_BASE;
  return TURTLE_LUNGE * Math.max(0, Math.min(1, reach / TURTLE_LUNGE_REACH));
}

// 어지러운 박쥐 왕 머리 위를 도는 별
function drawDizzyStars(ctx: DrawContext, x: number, y: number, time: number): void {
  'worklet';
  for (let k = 0; k < 3; k++) {
    const a = time * 6 + (k * Math.PI * 2) / 3;
    fillCircle(ctx, { x: x + Math.cos(a) * 18, y: y + Math.sin(a) * 4, radius: 2.5 }, '#ffe066');
  }
}

export function drawBoss(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  // 두더지는 싸움이 시작되기 전에는 땅속에 있어 안 보인다
  if (boss.kind === 'mole' && boss.state === 'wait') return;
  const name = bossPose(boss, world.time);
  const height = SPRITE_POSES[name].height;
  if (boss.state === 'defeated') {
    // 뒤집혀 떨어진다 (나는 보스는 y가 몸 가운데)
    const flying = boss.kind === 'bat' || boss.kind === 'queen';
    ctx.canvas.save();
    // 두더지는 땅에 박혀 땅 위로 나온 부분만 보인다
    if (boss.kind === 'mole') ctx.canvas.clipRect({ x: boss.x - 200, y: boss.groundY - 600, width: 400, height: 600 }, ClipOp.Intersect, false);
    ctx.canvas.rotate(180, boss.x, flying ? boss.y : boss.y - height / 2);
    drawPoseSprite(ctx, sprites, name, boss.x, boss.y, boss.facing);
    ctx.canvas.restore();
    if (boss.kind === 'mole') drawCrown(ctx, boss, sprites);
    return;
  }
  if (boss.kind === 'mole') {
    if (boss.state === 'burrow') {
      const rumbling = boss.time > BURROW_SECONDS - RUMBLE_SECONDS;
      drawPoseSprite(ctx, sprites, name, boss.x, boss.groundY + Math.sin(world.time * (rumbling ? 45 : 20)) * (rumbling ? 3.5 : 1.5), 1);
      return;
    }
    if (boss.state === 'emerge') {
      // 땅에서 솟아오른다
      const rise = Math.min(1, boss.time / 0.4);
      ctx.canvas.save();
      ctx.canvas.clipRect({ x: boss.x - 60, y: boss.y - 80, width: 120, height: 80 }, ClipOp.Intersect, true);
      drawPoseSprite(ctx, sprites, name, boss.x, boss.y + height * (1 - rise), boss.facing);
      ctx.canvas.restore();
      return;
    }
    const shake = boss.state === 'laugh' ? Math.sin(world.time * 30) * 2 : 0;
    drawPoseSprite(ctx, sprites, name, boss.x + shake, boss.y, boss.facing);
    if (isMoleAngry(boss) && (boss.state === 'charge' || boss.state === 'skid')) drawSteam(ctx, boss, sprites, world.time);
    return;
  }
  if (boss.kind === 'turtle') {
    drawPoseSprite(ctx, sprites, name, boss.x + boss.facing * turtleLunge(boss), boss.groundY, boss.facing);
    return;
  }
  if (boss.kind === 'bat' && boss.state === 'wait') fillBox(ctx, { x: boss.x - 2, y: 0, width: 4, height: Math.max(0, boss.y - height / 2 + 2) }, '#3a2a20');
  drawPoseSprite(ctx, sprites, name, boss.x, boss.y, boss.facing);
  if (boss.kind === 'bat' && boss.state === 'stunned') drawDizzyStars(ctx, boss.x + boss.facing * 6, boss.y - 32, world.time);
}

// 화면 위 보스 체력 막대 (화면 기준)
export function drawBossBar(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss || boss.state === 'wait' || boss.state === 'defeated') return;
  const width = 150;
  const x = (JUNGLE_WORLD_SIZE.width - width) / 2;
  fillBox(ctx, { x: x - 3, y: 8, width: width + 6, height: 14 }, 'rgba(0,0,0,0.45)', 7);
  const cell = width / boss.maxHp;
  for (let i = 0; i < boss.maxHp; i++) {
    fillBox(ctx, { x: x + i * cell + 1, y: 11, width: cell - 2, height: 8 }, i < boss.hp ? '#e5484d' : 'rgba(255,255,255,0.25)', 4);
  }
}
