import type { DrawContext } from '../action/drawing';
import { BAT_SWOOP_SECONDS, ENEMY_DEFEAT_SECONDS, ENEMY_SPECS, TURTLE_BITE_SECONDS } from './enemy-specs';
import { WARN_SECONDS } from './go-stop';
import { GUARD_ASLEEP, GUARD_DOZE } from './guard';
import { drawPoseSprite, flapFrame, walkFrame } from './sprite-poses';
import type { JungleSpriteName, JungleSprites } from './sprites';
import type { JungleEnemy, JungleWorld } from './world';

// 적 그림 (2026-12-28 19-3d ②). 걷는 적은 가는 쪽, 나머지는 주인공 쪽을 보고, 쓰러지면 뒤집혀 떨어진다

// 걷기 한 칸에 가는 거리. 그림에서 디딘 발이 한 칸에 움직이는 거리와 같아 발이 미끄러지지 않는다
const MOLE_STRIDE = 3.6;
const BEETLE_STRIDE = 2.7;
const PANGOLIN_STRIDE = 3.2;
const TURTLE_STRIDE = 3.3;
const SNAKE_STRIDE = 6.4;
// 파수꾼과 도롱뇽은 걸은 거리(timer)로 센다
const GUARD_STRIDE = 11.3;
const NEWT_STRIDE = 2.8;
// 자는 파수꾼이 숨 쉬는 빠르기, 깨기 전 들썩이는 빠르기와 거리
const GUARD_BREATH = 1.4;
const GUARD_TWITCH = 5;
const GUARD_SHIVER = 0.65;
// 1초에 날갯짓 그림이 바뀌는 횟수
const WASP_FLAPS = 22;
const PARROT_FLAPS = 8;
const BAT_FLAPS = 11;
// 씨앗을 뱉은 뒤 부리를 벌리고 있는 시간
const SPIT_SECONDS = 0.3;
const PANGOLIN_BALL_RADIUS = 12;
// 거북이 물 때 몸을 앞으로 내미는 거리와 시간 (부리 끝이 무는 판정 끝에 닿게)
const TURTLE_LUNGE = 9;
const TURTLE_LUNGE_SECONDS = 0.08;

// 지금 보여 줄 동작 그림
export function enemyPose(enemy: JungleEnemy, time: number, stopTime: number): JungleSpriteName {
  'worklet';
  switch (enemy.kind) {
    case 'mole':
      return enemy.alive ? `mole-walk${walkFrame(enemy.x, MOLE_STRIDE)}` : 'mole-idle';
    case 'beetle':
      return enemy.alive ? `beetle-walk${walkFrame(enemy.x, BEETLE_STRIDE)}` : 'beetle-idle';
    case 'frog':
      return enemy.alive && enemy.y < enemy.baseY - 1 ? 'frog-jump' : 'frog-idle';
    case 'wasp':
      return `wasp-fly${flapFrame(time, WASP_FLAPS)}`;
    case 'parrot':
      return enemy.alive && enemy.timer < SPIT_SECONDS ? 'parrot-spit' : `parrot-fly${flapFrame(time, PARROT_FLAPS)}`;
    case 'bat':
      return enemy.alive && enemy.action <= 0 ? 'bat-hang' : `bat-fly${flapFrame(time, BAT_FLAPS)}`;
    case 'pangolin':
      if (!enemy.alive) return 'pangolin-idle';
      return enemy.action > 0 ? 'pangolin-ball' : `pangolin-walk${walkFrame(enemy.x, PANGOLIN_STRIDE)}`;
    case 'turtle':
      if (!enemy.alive) return 'turtle-idle';
      return enemy.action > 0 ? 'turtle-bite' : `turtle-walk${walkFrame(enemy.x, TURTLE_STRIDE)}`;
    case 'snake':
      if (!enemy.alive || enemy.vy !== 0) return 'snake-leap';
      return enemy.action > 0 ? 'snake-coil' : `snake-walk${walkFrame(enemy.x, SNAKE_STRIDE)}`;
    case 'guard':
      if (enemy.action >= GUARD_ASLEEP) return `guard-ball${flapFrame(time, stopTime < WARN_SECONDS ? GUARD_TWITCH : GUARD_BREATH)}`;
      if (enemy.action > 0) return enemy.action < GUARD_DOZE ? 'guard-doze' : 'guard-curl';
      return `guard-walk${walkFrame(enemy.timer, GUARD_STRIDE)}`;
    case 'newt':
      return `newt-walk${walkFrame(enemy.timer, NEWT_STRIDE)}`;
    case 'lizard':
      if (enemy.alive && enemy.vy === 0) return 'lizard-crouch';
      return enemy.alive && enemy.vy < 0 ? 'lizard-leap' : 'lizard-fall';
  }
}

function drawOne(ctx: DrawContext, enemy: JungleEnemy, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const toPlayer = world.player.x < enemy.x ? -1 : 1;
  // 제자리로 돌아가는 박쥐는 가는 쪽을 본다
  const returning = enemy.roost && enemy.action > 0 && enemy.action < BAT_SWOOP_SECONDS / 2;
  const face = returning ? (enemy.vx >= 0 ? -1 : 1) : enemy.kind === 'frog' || enemy.kind === 'wasp' || enemy.kind === 'parrot' ? toPlayer : enemy.vx >= 0 ? 1 : -1;
  const name = enemyPose(enemy, world.time, world.stopTime);
  let x = enemy.x;
  if (name === 'turtle-bite') x += face * TURTLE_LUNGE * Math.min(1, (TURTLE_BITE_SECONDS - enemy.action) / TURTLE_LUNGE_SECONDS);
  // 깨기 직전의 파수꾼 뭉치는 부르르 떤다
  if (enemy.kind === 'guard' && enemy.action >= GUARD_ASLEEP && world.stopTime < WARN_SECONDS) x += Math.sin(world.time * 26) * GUARD_SHIVER;
  // 몸을 만 천산갑은 굴러간 거리만큼 돈다
  const spin = name === 'pangolin-ball' ? enemy.x / PANGOLIN_BALL_RADIUS : 0;
  drawPoseSprite(ctx, sprites, name, x, enemy.y, face, spin);
}

// 들이받힌 적이 보이는 시간, 90도 도는 간격
const RAMMED_SECONDS = 1;
const RAMMED_TURN_SECONDS = 0.09;

export function drawEnemies(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (enemy.x < world.cameraX - 40 || enemy.x > world.cameraX + 630) continue;
    if (!enemy.alive) {
      if (enemy.defeatTime > (enemy.rammed ? RAMMED_SECONDS : ENEMY_DEFEAT_SECONDS)) continue;
      // 뒤집혀 날아가며 떨어진다 (나는 적은 y가 몸 가운데)
      const spec = ENEMY_SPECS[enemy.kind];
      const middle = spec.flying ? enemy.y : enemy.y - spec.height / 2;
      ctx.canvas.save();
      // 들이받힌 적은 도트가 뭉개지지 않게 90도씩 돈다
      const turn = enemy.rammed ? -Math.sign(enemy.vx) * Math.floor(enemy.defeatTime / RAMMED_TURN_SECONDS) * 90 : 180;
      ctx.canvas.rotate(turn, enemy.x, middle);
      drawOne(ctx, enemy, world, sprites);
      ctx.canvas.restore();
      continue;
    }
    drawOne(ctx, enemy, world, sprites);
  }
}
