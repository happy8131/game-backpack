import { ENEMY_BULLET_HIT_RADIUS, SKY_WORLD_SIZE, type BulletTier } from './physics';
import type { Bullet } from './world';

// 총알 만들기와 움직이기 (worklet)

// 화면 밖으로 이만큼 나가면 총알을 지운다
const OFFSCREEN_MARGIN = 20;

// 각도(라디안, 0 = 아래쪽, 양수 = 오른쪽으로 기울어짐)로 적 총알을 쏜다
export function fireAngle(bullets: Bullet[], x: number, y: number, angle: number, speed: number): void {
  'worklet';
  bullets.push({ x, y, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed });
}

// (x, y)에서 목표 쪽을 향하는 각도
export function angleTo(x: number, y: number, targetX: number, targetY: number): number {
  'worklet';
  return Math.atan2(targetX - x, targetY - y);
}

// 목표를 향해 적 총알 한 발
export function fireAt(
  bullets: Bullet[],
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  speed: number
): void {
  'worklet';
  fireAngle(bullets, x, y, angleTo(x, y, targetX, targetY), speed);
}

// 사방으로 count발 (offset만큼 돌려서 시작)
export function fireRing(bullets: Bullet[], x: number, y: number, count: number, speed: number, offset = 0): void {
  'worklet';
  for (let i = 0; i < count; i++) fireAngle(bullets, x, y, offset + (Math.PI * 2 * i) / count, speed);
}

// 총알을 움직이고 화면 밖으로 나간 총알은 뺀다
export function moveBullets(bullets: Bullet[], dt: number): Bullet[] {
  'worklet';
  const alive: Bullet[] = [];
  const { width, height } = SKY_WORLD_SIZE;
  for (const bullet of bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    if (
      bullet.x < -OFFSCREEN_MARGIN ||
      bullet.x > width + OFFSCREEN_MARGIN ||
      bullet.y < -OFFSCREEN_MARGIN ||
      bullet.y > height + OFFSCREEN_MARGIN
    ) {
      continue;
    }
    alive.push(bullet);
  }
  return alive;
}

// 적 총알 등급을 붙인다: from번째부터 새로 쏜 총알 (중간 보스, 보스)
export function markBulletTier(bullets: Bullet[], from: number, tier: BulletTier): void {
  'worklet';
  for (let i = from; i < bullets.length; i++) bullets[i].tier = tier;
}

export function enemyBulletCircle(bullet: Bullet) {
  'worklet';
  return { x: bullet.x, y: bullet.y, radius: ENEMY_BULLET_HIT_RADIUS[bullet.tier ?? 0] };
}
