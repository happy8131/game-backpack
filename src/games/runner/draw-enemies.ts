import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { drawFish } from './draw-water';
import { ENEMY_SPECS, FISH_LEAP_SPEED, FISH_WARN_SECONDS } from './enemy-specs';
import { fishHidden, type Enemy } from './enemies';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 적 그리기 (worklet, 18-5c, 그림은 18-5g). 그림이 있으면 그림에 움직임(뒤뚱·날갯짓·폴짝·부풀기)을 코드로 더하고,
// 없으면 코드 도형. 가운데를 기준으로 그리고,
// 왼쪽으로 가면 좌우를 뒤집는다(그림은 오른쪽을 보고 그림). 잡히면 뒤집혀 돌며 떨어진다

const EYE = '#1d1d1f';

// 눈 하나 (흰자 + 눈동자)
function eye(ctx: DrawContext, x: number, y: number, r: number): void {
  'worklet';
  fillCircle(ctx, { x, y, radius: r }, '#ffffff');
  fillCircle(ctx, { x: x + r * 0.3, y, radius: r * 0.55 }, EYE);
}

function hedgehog(ctx: DrawContext, w: number, h: number, t: number): void {
  'worklet';
  const step = Math.sin(t * 12) * 2;
  // 등 가시
  const spikes: [number, number][] = [[-w / 2, h / 2 - 4]];
  for (let i = 0; i <= 6; i++) {
    const x = -w / 2 + (i * w * 0.75) / 6;
    spikes.push([x, -h / 2 + (i % 2 === 0 ? 0 : 6)]);
  }
  spikes.push([w * 0.25, h / 2 - 4]);
  fillPolygon(ctx, spikes, '#5b3a1e');
  fillCircle(ctx, { x: -2, y: 3, radius: h / 2 - 1 }, '#8a5a2b');
  // 얼굴과 코
  fillCircle(ctx, { x: w * 0.28, y: 4, radius: 7 }, '#e8c39e');
  fillCircle(ctx, { x: w / 2 - 1, y: 5, radius: 2.5 }, EYE);
  eye(ctx, w * 0.28, 1, 2.6);
  fillBox(ctx, { x: -8 + step, y: h / 2 - 3, width: 5, height: 3 }, '#3b2512', 1.5);
  fillBox(ctx, { x: 4 - step, y: h / 2 - 3, width: 5, height: 3 }, '#3b2512', 1.5);
}

function frog(ctx: DrawContext, w: number, h: number, air: boolean): void {
  'worklet';
  const stretch = air ? 1.12 : 1;
  fillBox(ctx, { x: -w / 2 + 2, y: h / 2 - 6, width: w - 4, height: 6 }, '#2f8f46', 3);
  fillCircle(ctx, { x: 0, y: 3, radius: (h / 2) * stretch - 1 }, '#46b35e');
  fillCircle(ctx, { x: 0, y: 7, radius: h / 2 - 6 }, '#b8e6a0');
  eye(ctx, -5, -h / 2 + 3, 4);
  eye(ctx, 6, -h / 2 + 3, 4);
  fillBox(ctx, { x: -2, y: 4, width: 9, height: 2 }, '#1f5e2e', 1);
}

function bee(ctx: DrawContext, w: number, h: number, t: number): void {
  'worklet';
  const flap = Math.sin(t * 40) * 4;
  fillCircle(ctx, { x: -3, y: -h / 2 + 2 - flap, radius: 7 }, 'rgba(220,240,255,0.85)');
  fillCircle(ctx, { x: 5, y: -h / 2 + 3 + flap * 0.5, radius: 6 }, 'rgba(220,240,255,0.85)');
  fillBox(ctx, { x: -w / 2, y: -h / 2 + 4, width: w - 2, height: h - 6 }, '#ffd23f', (h - 6) / 2);
  fillBox(ctx, { x: -4, y: -h / 2 + 4, width: 4, height: h - 6 }, '#1d1d1f');
  fillBox(ctx, { x: 4, y: -h / 2 + 4, width: 4, height: h - 6 }, '#1d1d1f');
  fillPolygon(ctx, [[-w / 2, 0], [-w / 2 - 6, 2], [-w / 2, 4]], '#1d1d1f');
  eye(ctx, w / 2 - 6, -1, 3);
}

function beetle(ctx: DrawContext, w: number, h: number, t: number, flash: boolean, cracked: boolean): void {
  'worklet';
  const step = Math.sin(t * 10) * 2;
  for (let i = 0; i < 3; i++) {
    const x = -w / 2 + 6 + i * 9;
    fillBox(ctx, { x: x + (i % 2 === 0 ? step : -step), y: h / 2 - 4, width: 3, height: 4 }, '#2a1840');
  }
  fillBox(ctx, { x: -w / 2, y: -h / 2 + 4, width: w - 6, height: h - 6 }, flash ? '#ffffff' : '#6c3fb5', (h - 6) / 2);
  fillBox(ctx, { x: -4, y: -h / 2 + 5, width: 2, height: h - 8 }, '#3d2170');
  if (cracked) fillPolygon(ctx, [[-10, -4], [-6, 0], [-9, 4], [-5, 2]], '#ffffff');
  fillCircle(ctx, { x: w / 2 - 6, y: 2, radius: 7 }, '#3d2170');
  fillPolygon(ctx, [[w / 2 - 2, -3], [w / 2 + 5, -9], [w / 2 + 1, -1]], '#3d2170');
  eye(ctx, w / 2 - 4, 0, 2.6);
}

function bat(ctx: DrawContext, w: number, h: number, t: number): void {
  'worklet';
  const flap = Math.sin(t * 22) * 6;
  fillPolygon(ctx, [[-2, 0], [-w / 2 - 4, -6 - flap], [-w / 2 + 2, 4], [-6, 5]], '#4a2b63');
  fillPolygon(ctx, [[2, 0], [w / 2 + 4, -6 - flap], [w / 2 - 2, 4], [6, 5]], '#4a2b63');
  fillCircle(ctx, { x: 0, y: 1, radius: h / 2 - 1 }, '#6b3f8c');
  fillPolygon(ctx, [[-5, -5], [-3, -h / 2 - 3], [-1, -6]], '#6b3f8c');
  fillPolygon(ctx, [[5, -5], [3, -h / 2 - 3], [1, -6]], '#6b3f8c');
  fillCircle(ctx, { x: 3, y: 0, radius: 2 }, '#ffd23f');
  fillCircle(ctx, { x: -3, y: 0, radius: 2 }, '#ffd23f');
}

function gust(ctx: DrawContext, w: number, h: number, t: number): void {
  'worklet';
  const wob = Math.sin(t * 5) * 2;
  const color = 'rgba(235,245,255,0.85)';
  fillCircle(ctx, { x: -w / 4, y: 4 + wob, radius: h / 3 }, color);
  fillCircle(ctx, { x: w / 4, y: 4 - wob, radius: h / 3 }, color);
  fillCircle(ctx, { x: 0, y: -3, radius: h / 2.4 }, color);
  // 부는 입과 바람 줄
  eye(ctx, -6, -4, 3);
  eye(ctx, 4, -4, 3);
  fillCircle(ctx, { x: -w / 2 + 6, y: 4, radius: 3 }, '#7f9bb8');
  fillBox(ctx, { x: -w / 2 - 14 - wob * 2, y: 0, width: 10, height: 2 }, 'rgba(255,255,255,0.7)', 1);
  fillBox(ctx, { x: -w / 2 - 18 + wob * 2, y: 8, width: 12, height: 2 }, 'rgba(255,255,255,0.7)', 1);
}

// 물고기가 곧 튀어 오른다는 표시: 물 표면에서 거품이 들썩인다
function drawSplashWarning(ctx: DrawContext, x: number, surface: number, time: number): void {
  'worklet';
  for (let i = 0; i < 3; i++) {
    const bob = Math.abs(Math.sin(time * 14 + i * 2)) * 6;
    fillCircle(ctx, { x: x - 8 + i * 8, y: surface - bob, radius: 3 + (i % 2) }, 'rgba(255,255,255,0.9)');
  }
}

// 그림은 판정 상자보다 조금 크게
const SPRITE_SCALE = 1.4;

// 그림으로 그리기 (0,0이 가운데). 종류마다 움직임을 더한다
function drawEnemyImage(ctx: DrawContext, enemy: Enemy, sprites: RunnerSprites, w: number, h: number, t: number, now: number): boolean {
  'worklet';
  if (enemy.kind === 'fish') {
    // 물고기 그림은 머리가 위: 올라갈 땐 위, 꼭대기에서 돌아 떨어질 땐 아래를 본다
    const fish = sprites['enemy-fish'];
    if (fish === null) return false;
    const fishScale = Math.min((w * 1.5) / fish.width(), (h * 1.5) / fish.height());
    const turn = Math.max(0, Math.min(1, (enemy.vy / FISH_LEAP_SPEED + 1) / 2));
    const options = { rotation: turn * Math.PI };
    drawSprite(ctx, fish, 0, 0, fish.width() * fishScale, fish.height() * fishScale, options);
    if (now - enemy.hitTime < 0.12) drawSprite(ctx, fish, 0, 0, fish.width() * fishScale, fish.height() * fishScale, { ...options, tint: '#ffffff', tintAlpha: 0.7 });
    return true;
  }
  const image =
    enemy.kind === 'hedgehog' ? sprites['enemy-hedgehog']
      : enemy.kind === 'bee' ? sprites['enemy-bee']
        : enemy.kind === 'frog' ? sprites['enemy-frog']
          : enemy.kind === 'beetle' ? sprites['enemy-beetle']
            : enemy.kind === 'bat' ? sprites['enemy-bat']
              : sprites['enemy-gust'];
  if (image === null) return false;
  const scale = Math.min((w * SPRITE_SCALE) / image.width(), (h * SPRITE_SCALE) / image.height());
  let dw = image.width() * scale;
  let dh = image.height() * scale;
  let y = 0;
  let rotation = 0;
  if (enemy.kind === 'hedgehog' || enemy.kind === 'beetle') {
    // 걷기: 좌우로 뒤뚱, 걸음마다 살짝 통통 (발은 땅에 붙게 아래 끝 기준)
    rotation = Math.sin(t * 10) * 0.08;
    y = -Math.abs(Math.sin(t * 10)) * 1.5;
  } else if (enemy.kind === 'frog') {
    // 공중이면 길게 늘어나고, 쉬는 동안은 숨쉬듯 눌림
    const air = enemy.vy !== 0;
    dh *= air ? 1.12 : 1 - (0.5 + Math.sin(t * 5) * 0.5) * 0.08;
    dw *= air ? 0.92 : 1;
    rotation = air ? -0.15 : 0;
  } else if (enemy.kind === 'bee') {
    // 빠른 날갯짓으로 살짝 떨림
    dh *= 1 + Math.sin(t * 40) * 0.05;
    rotation = Math.sin(t * 6) * 0.1;
  } else if (enemy.kind === 'bat') {
    // 날갯짓: 세로로 접혔다 펴짐
    dh *= 0.75 + Math.abs(Math.sin(t * 14)) * 0.3;
  } else {
    // 바람 정령: 볼을 부풀렸다 줄였다
    const puff = 1 + Math.sin(t * 6) * 0.06;
    dw *= puff;
    dh *= puff;
  }
  // 아래 끝을 판정 상자 바닥에 맞춘다 (날지 않는 적)
  const ground = enemy.kind === 'hedgehog' || enemy.kind === 'beetle' || enemy.kind === 'frog';
  const cy = ground ? h / 2 - dh / 2 + y : y;
  drawSprite(ctx, image, 0, cy, dw, dh, { rotation });
  // 맞은 순간 하얗게 번쩍
  if (now - enemy.hitTime < 0.12) drawSprite(ctx, image, 0, cy, dw, dh, { rotation, tint: '#ffffff', tintAlpha: 0.7 });
  return true;
}

// 종류별 그리기 (worklet은 부르는 곳보다 위에 있어야 실기에서 안 멈춘다)
function drawOne(ctx: DrawContext, enemy: Enemy, w: number, h: number, t: number, now: number): void {
  'worklet';
  switch (enemy.kind) {
    case 'hedgehog':
      hedgehog(ctx, w, h, t);
      break;
    case 'frog':
      frog(ctx, w, h, enemy.vy !== 0);
      break;
    case 'bee':
      bee(ctx, w, h, t);
      break;
    case 'beetle':
      beetle(ctx, w, h, t, now - enemy.hitTime < 0.15, enemy.hp < ENEMY_SPECS.beetle.hp);
      break;
    case 'bat':
      bat(ctx, w, h, t);
      break;
    case 'gust':
      gust(ctx, w, h, t);
      break;
    case 'fish':
      // 올라갈 때는 위, 떨어질 때는 아래를 본다 (가운데 기준 상자)
      drawFish(ctx, { x: -w / 2, y: -h / 2, width: w, height: h }, now - enemy.hitTime < 0.12, enemy.vy < 0, Number.MAX_VALUE);
      break;
  }
}

// 박쥐가 뒤에서 온다는 경고: 화면 왼쪽 끝에 깜빡이는 빨간 ! 표지와 오른쪽 화살표 (2026-12-20)
function drawBatWarning(ctx: DrawContext, y: number, time: number): void {
  'worklet';
  if (Math.floor(time * 8) % 2 === 1) return;
  const x = 18;
  fillCircle(ctx, { x, y, radius: 13 }, '#e5484d');
  fillCircle(ctx, { x, y, radius: 10.5 }, '#ff6b6b');
  fillBox(ctx, { x: x - 2, y: y - 7, width: 4, height: 9 }, '#ffffff', 2);
  fillBox(ctx, { x: x - 2, y: y + 4, width: 4, height: 4 }, '#ffffff', 2);
  fillPolygon(ctx, [[x + 17, y - 6], [x + 27, y], [x + 17, y + 6]], '#e5484d');
}

export function drawEnemies(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  for (const enemy of world.enemies) {
    if (enemy.state === 'gone' || enemy.state === 'waiting') continue;
    const spec = ENEMY_SPECS[enemy.kind];
    if (enemy.kind === 'bat' && enemy.state === 'active' && enemy.timer > 0) {
      drawBatWarning(ctx, enemy.y + spec.height / 2, world.time);
      continue;
    }
    const cx = enemy.x - world.scroll + spec.width / 2;
    if (cx < -60 || cx > RUNNER_WORLD_SIZE.width + 60) continue;
    if (fishHidden(enemy)) {
      // 물속 물고기: 튀어 오르기 직전 물보라(거품)로 알려 준다
      if (enemy.timer < FISH_WARN_SECONDS) drawSplashWarning(ctx, cx, enemy.baseY - 6, world.time);
      continue;
    }
    const cy = enemy.y + spec.height / 2;
    const t = world.time + enemy.phase;
    ctx.canvas.save();
    ctx.canvas.translate(cx, cy);
    if (enemy.state === 'dead') ctx.canvas.rotate(180 + enemy.spin * 57.3, 0, 0);
    // 그림은 오른쪽을 본다: 왼쪽으로 가면 뒤집기 (바람 정령은 늘 왼쪽으로 분다)
    if (enemy.vx < 0 && enemy.kind !== 'gust') ctx.canvas.scale(-1, 1);
    if (!drawEnemyImage(ctx, enemy, sprites, spec.width, spec.height, t, world.time)) drawOne(ctx, enemy, spec.width, spec.height, t, world.time);
    ctx.canvas.restore();
  }
}
