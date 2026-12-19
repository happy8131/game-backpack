import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { ENEMY_SPECS } from './enemy-specs';
import type { Enemy } from './enemies';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 적 그리기 (worklet, 18-5c). 지금은 코드 도형, 그림은 18-5g. 가운데를 기준으로 그리고,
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
  }
}

export function drawEnemies(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const enemy of world.enemies) {
    if (enemy.state === 'gone' || enemy.state === 'waiting') continue;
    const spec = ENEMY_SPECS[enemy.kind];
    const cx = enemy.x - world.scroll + spec.width / 2;
    if (cx < -60 || cx > RUNNER_WORLD_SIZE.width + 60) continue;
    const cy = enemy.y + spec.height / 2;
    const t = world.time + enemy.phase;
    ctx.canvas.save();
    ctx.canvas.translate(cx, cy);
    if (enemy.state === 'dead') ctx.canvas.rotate(180 + enemy.spin * 57.3, 0, 0);
    // 그림은 오른쪽을 본다: 왼쪽으로 가면 뒤집기 (바람 정령은 늘 왼쪽으로 분다)
    if (enemy.vx < 0 && enemy.kind !== 'gust') ctx.canvas.scale(-1, 1);
    drawOne(ctx, enemy, spec.width, spec.height, t, world.time);
    ctx.canvas.restore();
  }
}
