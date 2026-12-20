import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import type { Boss } from './boss';
import type { BossShot } from './boss-shots';
import { BOSS_DEFEAT_SECONDS, BOSS_DIM, BOSS_SPECS, BOSS_WARN_DISTANCE, SHOT_RADIUS } from './boss-specs';
import { RUNNER_WORLD_SIZE } from './physics';
import { HUD_TOP } from './draw-effects';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 보스·던진 것·보스 체력 막대 그리기 (worklet, 18-5e, 그림은 18-5g). 그림이 없으면 코드 도형.
// 보스는 왼쪽(사람 쪽)을 보고 서 있다. 맞으면 잠깐 하얗게, 쓰러지면 뒤집혀 떨어진다

const EYE = '#1d1d1f';

function eye(ctx: DrawContext, x: number, y: number, r: number): void {
  'worklet';
  fillCircle(ctx, { x, y, radius: r }, '#ffffff');
  fillCircle(ctx, { x: x - r * 0.3, y, radius: r * 0.55 }, EYE);
}

// 두더지 대장: 둥근 갈색 몸, 분홍 코, 큰 흰 발톱, 안전모
function mole(ctx: DrawContext, w: number, h: number, flash: boolean, t: number): void {
  'worklet';
  const body = flash ? '#ffffff' : '#6b4a2f';
  fillBox(ctx, { x: -w / 2, y: -h / 2 + 6, width: w, height: h - 6 }, body, w * 0.45);
  fillBox(ctx, { x: -w / 2 + 10, y: -h / 2 + 22, width: w - 24, height: h - 30 }, flash ? '#ffffff' : '#9c7454', 16);
  fillBox(ctx, { x: -w / 2 + 6, y: -h / 2 - 2, width: w - 18, height: 14 }, '#ffd23f', 7);
  fillBox(ctx, { x: -w / 2, y: -h / 2 + 8, width: w - 10, height: 4 }, '#f2b705', 2);
  eye(ctx, -12, -h / 2 + 20, 4);
  eye(ctx, 2, -h / 2 + 20, 4);
  fillCircle(ctx, { x: -w / 2 + 4, y: -h / 2 + 28, radius: 6 }, '#ff8fa3');
  const dig = Math.sin(t * 8) * 3;
  for (let i = 0; i < 3; i++) {
    fillPolygon(ctx, [[-w / 2 + 2 + i * 5, 4 + dig], [-w / 2 - 6 + i * 5, 14 + dig], [-w / 2 + 6 + i * 5, 10 + dig]], '#f2efe9');
  }
}

// 너구리 두목: 회색 몸, 검은 눈 가면, 줄무늬 꼬리
function raccoon(ctx: DrawContext, w: number, h: number, flash: boolean, t: number): void {
  'worklet';
  const body = flash ? '#ffffff' : '#8a8f98';
  const wag = Math.sin(t * 5) * 4;
  for (let i = 0; i < 4; i++) {
    fillCircle(ctx, { x: w / 2 + 2 + i * 3, y: 6 - i * 8 + wag * (i / 3), radius: 8 }, i % 2 === 0 ? '#3a3d44' : body);
  }
  fillBox(ctx, { x: -w / 2 + 4, y: -h / 2 + 18, width: w - 8, height: h - 18 }, body, 18);
  fillBox(ctx, { x: -w / 2 + 14, y: -h / 2 + 34, width: w - 28, height: h - 42 }, flash ? '#ffffff' : '#d9dce1', 12);
  fillCircle(ctx, { x: -4, y: -h / 2 + 18, radius: 18 }, body);
  fillPolygon(ctx, [[-18, -h / 2 + 6], [-14, -h / 2 - 8], [-6, -h / 2 + 2]], body);
  fillPolygon(ctx, [[4, -h / 2 + 2], [10, -h / 2 - 8], [14, -h / 2 + 6]], body);
  fillBox(ctx, { x: -20, y: -h / 2 + 12, width: 30, height: 10 }, '#2b2d33', 5);
  eye(ctx, -13, -h / 2 + 17, 3.5);
  eye(ctx, 2, -h / 2 + 17, 3.5);
  fillCircle(ctx, { x: -20, y: -h / 2 + 26, radius: 3 }, EYE);
}

// 곰 임금: 큰 갈색 몸, 둥근 귀, 노란 왕관
function bear(ctx: DrawContext, w: number, h: number, flash: boolean): void {
  'worklet';
  const body = flash ? '#ffffff' : '#8b5a2b';
  fillCircle(ctx, { x: -20, y: -h / 2 + 10, radius: 10 }, body);
  fillCircle(ctx, { x: 16, y: -h / 2 + 10, radius: 10 }, body);
  fillBox(ctx, { x: -w / 2, y: -h / 2 + 30, width: w, height: h - 30 }, body, 26);
  fillBox(ctx, { x: -w / 2 + 16, y: -h / 2 + 46, width: w - 32, height: h - 56 }, flash ? '#ffffff' : '#c9935a', 18);
  fillCircle(ctx, { x: -2, y: -h / 2 + 30, radius: 24 }, body);
  fillPolygon(ctx, [[-20, -h / 2 + 8], [-20, -h / 2 - 12], [-10, -h / 2 - 2], [-2, -h / 2 - 16], [6, -h / 2 - 2], [16, -h / 2 - 12], [16, -h / 2 + 8]], '#ffd23f');
  fillCircle(ctx, { x: -2, y: -h / 2 - 4, radius: 3 }, '#e5484d');
  eye(ctx, -12, -h / 2 + 26, 4);
  eye(ctx, 6, -h / 2 + 26, 4);
  fillBox(ctx, { x: -14, y: -h / 2 + 34, width: 16, height: 11 }, flash ? '#ffffff' : '#e8c39e', 6);
  fillCircle(ctx, { x: -8, y: -h / 2 + 36, radius: 3.5 }, EYE);
}

// 그림은 판정 상자보다 조금 크게, 아래 끝을 상자 바닥에 맞춘다
const BOSS_SPRITE_SCALE = 1.35;
const SHOT_SPRITE_SCALE = 2.6;

// 보스 그림 (0,0이 가운데). 주인공(왼쪽)을 보게 돌리고, 던지기 직전 뒤로 젖혔다 앞으로 숙이며 숨쉰다
function drawBossImage(ctx: DrawContext, boss: Boss, sprites: RunnerSprites, w: number, h: number, flash: boolean, t: number): boolean {
  'worklet';
  const image = boss.kind === 'mole' ? sprites['boss-mole'] : boss.kind === 'raccoon' ? sprites['boss-raccoon'] : sprites['boss-bear'];
  if (image === null) return false;
  const scale = Math.min((w * BOSS_SPRITE_SCALE) / image.width(), (h * BOSS_SPRITE_SCALE) / image.height());
  const dw = image.width() * scale;
  let dh = image.height() * scale;
  let rotation = 0;
  if (boss.state === 'fighting') {
    // 던지기 직전 0.3초: 뒤로 젖히며 움츠림, 그 밖에는 숨쉬기
    const windUp = boss.timer < 0.3 ? 1 - boss.timer / 0.3 : 0;
    rotation = windUp * 0.12;
    dh *= 1 - windUp * 0.06 + Math.sin(t * 3) * 0.015;
  }
  const cy = h / 2 - dh / 2;
  // 보스 그림 3장 모두 왼쪽(주인공 쪽)을 보고 그려져 있어 뒤집지 않는다 (2026-12-20 너구리가 뒤돌아 있던 것 고침)
  const flipX = false;
  drawSprite(ctx, image, 0, cy, dw, dh, { rotation: flipX ? -rotation : rotation, flipX });
  if (flash) drawSprite(ctx, image, 0, cy, dw, dh, { rotation: flipX ? -rotation : rotation, flipX, tint: '#ffffff', tintAlpha: 0.7 });
  return true;
}

function drawBossBody(ctx: DrawContext, boss: Boss, w: number, h: number, flash: boolean, t: number): void {
  'worklet';
  if (boss.kind === 'mole') mole(ctx, w, h, flash, t);
  else if (boss.kind === 'raccoon') raccoon(ctx, w, h, flash, t);
  else bear(ctx, w, h, flash);
}

function drawShot(ctx: DrawContext, shot: BossShot, x: number, sprites: RunnerSprites): void {
  'worklet';
  const r = SHOT_RADIUS[shot.kind];
  const y = shot.y;
  const image =
    shot.kind === 'clod' ? sprites['shot-clod']
      : shot.kind === 'cone' ? sprites['shot-cone']
        : shot.kind === 'honey' ? sprites['shot-honey']
          : shot.kind === 'log' ? sprites['shot-log']
            : sprites['shot-stone'];
  if (image !== null) {
    // 그림: 꿀단지는 똑바로 흔들리고, 나머지는 구르며 돈다
    const size = r * SHOT_SPRITE_SCALE;
    const scale = size / Math.max(image.width(), image.height());
    const rotation = shot.kind === 'honey' ? Math.sin(shot.spin) * 0.3 : shot.spin;
    drawSprite(ctx, image, x, y, image.width() * scale, image.height() * scale, { rotation });
    return;
  }
  switch (shot.kind) {
    case 'clod':
      fillCircle(ctx, { x, y, radius: r }, '#7a5130');
      fillCircle(ctx, { x: x - 3, y: y - 3, radius: r * 0.35 }, '#a3754c');
      break;
    case 'cone':
      ctx.canvas.save();
      ctx.canvas.translate(x, y);
      ctx.canvas.rotate(shot.spin * 57.3, 0, 0);
      fillBox(ctx, { x: -r * 0.8, y: -r, width: r * 1.6, height: r * 2 }, '#8a5a2b', r * 0.7);
      for (let i = -1; i <= 1; i++) fillBox(ctx, { x: -r * 0.8, y: i * 5 - 1, width: r * 1.6, height: 2 }, '#5b3a1e');
      ctx.canvas.restore();
      break;
    case 'honey':
      fillBox(ctx, { x: x - r, y: y - r + 3, width: r * 2, height: r * 2 - 3 }, '#ffb020', 6);
      fillBox(ctx, { x: x - r - 1, y: y - r, width: r * 2 + 2, height: 5 }, '#c47a12', 2);
      fillCircle(ctx, { x: x - 3, y: y + 1, radius: 2.5 }, '#ffe6a3');
      break;
    case 'log':
      ctx.canvas.save();
      ctx.canvas.translate(x, y);
      ctx.canvas.rotate(shot.spin * 57.3, 0, 0);
      fillCircle(ctx, { x: 0, y: 0, radius: r }, '#8a5a2b');
      fillCircle(ctx, { x: 0, y: 0, radius: r * 0.7 }, '#d9a066');
      fillBox(ctx, { x: -r * 0.6, y: -1, width: r * 1.2, height: 2 }, '#8a5a2b');
      ctx.canvas.restore();
      break;
    case 'stone':
      fillCircle(ctx, { x, y, radius: r }, '#7c7c80');
      fillCircle(ctx, { x: x - 2, y: y - 2, radius: r * 0.4 }, '#a9a9ae');
      break;
  }
}

// 보스 체력 막대 (오른쪽 위, 보스 방에서만)
function drawBossHealth(ctx: DrawContext, boss: Boss): void {
  'worklet';
  const spec = BOSS_SPECS[boss.kind];
  const width = 120;
  const x = RUNNER_WORLD_SIZE.width - 16 - width;
  const y = HUD_TOP + 18;
  fillCircle(ctx, { x: x - 9, y: y + 5, radius: 6 }, '#e5484d');
  fillBox(ctx, { x, y, width, height: 10 }, 'rgba(27, 35, 51, 0.3)', 5);
  const ratio = Math.max(0, boss.hp / spec.hp);
  if (ratio > 0) fillBox(ctx, { x, y, width: width * ratio, height: 10 }, '#e5484d', 5);
}

// 세계 안(카메라를 따라 움직이는 층)에서 보스와 던진 것
export function drawBoss(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  const boss = world.boss;
  if (boss === null) return;
  for (const shot of world.bossShots) drawShot(ctx, shot, shot.x - world.scroll, sprites);
  if (boss.state === 'waiting') return;
  const spec = BOSS_SPECS[boss.kind];
  const cx = boss.x - world.scroll + spec.width / 2;
  if (cx < -100 || cx > RUNNER_WORLD_SIZE.width + 100) return;
  const breathe = boss.state === 'fighting' ? Math.sin(world.time * 3) * 1.5 : 0;
  ctx.canvas.save();
  ctx.canvas.translate(cx, boss.y + spec.height / 2 + breathe);
  if (boss.state === 'defeated') ctx.canvas.rotate(180, 0, 0);
  const flash = world.time - boss.hitTime < 0.12;
  if (!drawBossImage(ctx, boss, sprites, spec.width, spec.height, flash, world.time)) drawBossBody(ctx, boss, spec.width, spec.height, flash, world.time);
  ctx.canvas.restore();
}

// 보스 예고 (2026-12-20): 보스 방에 다가가면 배경(하늘·숲)이 점점 어두워지고, 보스전 동안 어둡게, 쓰러뜨리면 다시 밝아진다.
// 땅·사람·보스는 그 위에 그려서 밝게 보인다
export function drawBossDim(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const boss = world.boss;
  if (boss === null) return;
  let dim = BOSS_DIM;
  if (boss.state === 'waiting') {
    const left = world.arenaStart - world.scroll;
    if (left >= BOSS_WARN_DISTANCE) return;
    dim = BOSS_DIM * (1 - left / BOSS_WARN_DISTANCE);
  } else if (boss.state === 'defeated') {
    dim = BOSS_DIM * Math.max(0, 1 - boss.defeatTime / BOSS_DEFEAT_SECONDS);
  }
  if (dim <= 0) return;
  fillBox(ctx, { x: 0, y: 0, width: RUNNER_WORLD_SIZE.width, height: RUNNER_WORLD_SIZE.height }, `rgba(12,10,40,${dim})`);
}

// 화면 위(카메라와 상관없는 층)에 그리는 보스 체력
export function drawBossHud(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  if (world.boss !== null && world.arena) drawBossHealth(ctx, world.boss);
}
