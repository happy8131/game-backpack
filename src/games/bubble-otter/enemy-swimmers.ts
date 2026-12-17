import type { Enemy } from './enemies';
import {
  ANGRY_SPEED_SCALE,
  BUBBLE_WORLD_SIZE,
  DART_DASH_SPEED,
  DART_HEIGHT,
  DART_SPEED,
  DART_WIDTH,
  GULL_DIVE_SPEED,
  GULL_HEIGHT,
  GULL_SPEED,
  GULL_WIDTH,
  JELLY_RADIUS,
  JELLY_SPEED,
  PUFFER_PUFFED_RADIUS,
  PUFFER_RADIUS,
  PUFFER_SPEED,
  TILE,
} from './physics';
import type { Otter } from './world';

// 발판을 무시하고 떠다니는 적 (worklet): 해파리, 복어, 돌진 물고기, 갈매기. 기준점은 몸 가운데

type Box = { x: number; y: number; width: number; height: number };

const LEFT = TILE;
const RIGHT = BUBBLE_WORLD_SIZE.width - TILE;
const TOP = TILE;
const BOTTOM = BUBBLE_WORLD_SIZE.height - TILE;

function angryScale(enemy: Enemy): number {
  'worklet';
  return enemy.angry ? ANGRY_SPEED_SCALE : 1;
}

// 벽에 닿으면 돌아선다 (half: 몸 가로 반)
function bounceOnWalls(enemy: Enemy, half: number): void {
  'worklet';
  if (enemy.x <= LEFT + half || enemy.x >= RIGHT - half) {
    enemy.x = Math.min(RIGHT - half, Math.max(LEFT + half, enemy.x));
    enemy.dir = -enemy.dir;
  }
}

// 해파리: 대각선으로 떠다니며 벽·천장·바닥에서 튕긴다
export function moveJelly(jelly: Enemy, dt: number): void {
  'worklet';
  const speed = JELLY_SPEED * angryScale(jelly);
  jelly.phase += dt * 4;
  jelly.x += jelly.vx * dt;
  jelly.y += jelly.vy * dt;
  if (jelly.x <= LEFT + JELLY_RADIUS || jelly.x >= RIGHT - JELLY_RADIUS) {
    jelly.x = Math.min(RIGHT - JELLY_RADIUS, Math.max(LEFT + JELLY_RADIUS, jelly.x));
    jelly.vx = -jelly.vx;
  }
  if (jelly.y <= TOP + JELLY_RADIUS || jelly.y >= BOTTOM - JELLY_RADIUS) {
    jelly.y = Math.min(BOTTOM - JELLY_RADIUS, Math.max(TOP + JELLY_RADIUS, jelly.y));
    jelly.vy = -jelly.vy;
  }
  jelly.vx = Math.sign(jelly.vx || 1) * speed;
  jelly.vy = Math.sign(jelly.vy || 1) * speed * 0.8;
}

// 복어: 옆으로 헤엄치며 출렁이고, 3.5초마다 1.2초 동안 부푼다 (mode 1 = 부푼 상태)
export function movePuffer(puffer: Enemy, dt: number): void {
  'worklet';
  puffer.phase += dt * 3;
  puffer.timer -= dt;
  if (puffer.timer <= 0) {
    puffer.mode = puffer.mode === 1 ? 0 : 1;
    puffer.timer = puffer.mode === 1 ? 1.2 : 3.5;
  }
  // 부푼 동안은 느리게
  const speed = PUFFER_SPEED * angryScale(puffer) * (puffer.mode === 1 ? 0.4 : 1);
  puffer.x += puffer.dir * speed * dt;
  bounceOnWalls(puffer, PUFFER_PUFFED_RADIUS);
  // 제 높이(방울 높이)로 천천히 옮겨 가고, 출렁임은 방울 높이에서 크게 벗어나지 않을 만큼만
  puffer.baseY += (puffer.homeY - puffer.baseY) * Math.min(1, dt * 2);
  puffer.y = puffer.baseY + Math.sin(puffer.phase) * 6;
  puffer.vx = puffer.dir * speed;
}

// 돌진 물고기: 제 높이를 오간다. 해달이 같은 높이 앞쪽에 있으면 0.35초 떨고(mode 2) 0.7초 돌진(mode 1), 2초 쉰다
export function moveDart(dart: Enemy, otter: Otter, dt: number): void {
  'worklet';
  const scale = angryScale(dart);
  dart.phase += dt * 8;
  dart.timer -= dt;
  const otterMid = otter.y - 11;
  if (dart.mode === 0 && dart.timer <= 0) {
    const ahead = (otter.x - dart.x) * dart.dir;
    if (Math.abs(otterMid - dart.y) < 26 && ahead > 0 && ahead < 190) {
      dart.mode = 2;
      dart.timer = 0.35;
    }
  } else if (dart.mode === 2 && dart.timer <= 0) {
    dart.mode = 1;
    dart.timer = 0.7;
  } else if (dart.mode === 1 && dart.timer <= 0) {
    dart.mode = 0;
    dart.timer = 2 / scale;
  }
  const speed = dart.mode === 1 ? DART_DASH_SPEED * scale : dart.mode === 2 ? 0 : DART_SPEED * scale;
  dart.x += dart.dir * speed * dt;
  bounceOnWalls(dart, DART_WIDTH / 2);
  // 제 높이(방울 높이)로 천천히 옮겨 간다
  dart.y += (dart.homeY - dart.y) * Math.min(1, dt * 2);
  dart.vx = dart.dir * speed;
}

// 갈매기: 위쪽 제 높이를 날다가(mode 0) 해달이 있던 자리로 내리꽂고(mode 1) 다시 올라간다(mode 2)
export function moveGull(gull: Enemy, otter: Otter, dt: number): void {
  'worklet';
  const scale = angryScale(gull);
  gull.phase += dt * 10;
  gull.timer -= dt;
  if (gull.mode === 0) {
    gull.x += gull.dir * GULL_SPEED * scale * dt;
    bounceOnWalls(gull, GULL_WIDTH / 2);
    gull.y += (gull.homeY - gull.y) * Math.min(1, dt * 3);
    if (gull.timer <= 0) {
      const dx = otter.x - gull.x;
      const dy = otter.y - 11 - gull.y;
      const length = Math.max(1, Math.hypot(dx, dy));
      gull.vx = (dx / length) * GULL_DIVE_SPEED * scale;
      gull.vy = (dy / length) * GULL_DIVE_SPEED * scale;
      gull.dir = dx < 0 ? -1 : 1;
      gull.mode = 1;
      gull.timer = Math.min(1.6, length / (GULL_DIVE_SPEED * scale));
    }
  } else if (gull.mode === 1) {
    gull.x += gull.vx * dt;
    gull.y += gull.vy * dt;
    bounceOnWalls(gull, GULL_WIDTH / 2);
    if (gull.timer <= 0 || gull.y >= BOTTOM - GULL_HEIGHT) {
      gull.mode = 2;
    }
  } else {
    gull.y -= 80 * scale * dt;
    gull.x += gull.dir * GULL_SPEED * 0.5 * scale * dt;
    bounceOnWalls(gull, GULL_WIDTH / 2);
    if (gull.y <= gull.homeY) {
      gull.y = gull.homeY;
      gull.mode = 0;
      gull.timer = (3 + Math.random() * 2) / scale;
    }
  }
}

export function swimmerBox(enemy: Enemy): Box {
  'worklet';
  if (enemy.kind === 'puffer') {
    const radius = enemy.mode === 1 ? PUFFER_PUFFED_RADIUS : PUFFER_RADIUS;
    return { x: enemy.x - radius, y: enemy.y - radius, width: radius * 2, height: radius * 2 };
  }
  if (enemy.kind === 'dart') {
    return { x: enemy.x - DART_WIDTH / 2, y: enemy.y - DART_HEIGHT / 2, width: DART_WIDTH, height: DART_HEIGHT };
  }
  if (enemy.kind === 'gull') {
    return { x: enemy.x - GULL_WIDTH / 2, y: enemy.y - GULL_HEIGHT / 2, width: GULL_WIDTH, height: GULL_HEIGHT };
  }
  return { x: enemy.x - JELLY_RADIUS, y: enemy.y - JELLY_RADIUS, width: JELLY_RADIUS * 2, height: JELLY_RADIUS * 2 };
}
