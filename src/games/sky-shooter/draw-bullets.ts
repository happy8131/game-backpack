import { fillBox, fillCircle, strokeCircle, type DrawContext } from '../action/drawing';
import { ENEMY_BULLET_DRAW_RADIUS, PLAYER_BULLET_SIZE, type BulletTier } from './physics';
import type { Bullet, SkyShooterWorld } from './world';

// 총알 그리기: 내 총알(노란 막대), 적 총알은 등급마다 크기와 색이 다르다 (2026-12-18)
// - 잡몹: 분홍 구슬에 흰 가운데
// - 중간 보스: 더 굵은 주황 구슬, 노란 가운데, 진한 테두리
// - 보스: 가장 굵은 붉은 보라 구슬, 숨쉬듯 빛나는 바깥 빛과 흰 가운데

const PLAYER = '#ffe066';
const ENEMY_COLORS: Record<BulletTier, { body: string; core: string; rim: string | null; glow: string | null }> = {
  0: { body: '#ff5d8f', core: '#ffffff', rim: null, glow: null },
  1: { body: '#ff8a1f', core: '#fff3a0', rim: '#8a3a00', glow: null },
  2: { body: '#e0306a', core: '#ffffff', rim: '#5a0a3a', glow: '#ff6ad5' },
};

function drawEnemyBullet(ctx: DrawContext, bullet: Bullet, time: number): void {
  'worklet';
  const tier = bullet.tier ?? 0;
  const radius = ENEMY_BULLET_DRAW_RADIUS[tier];
  const colors = ENEMY_COLORS[tier];
  const { x, y } = bullet;
  if (colors.glow) {
    // 보스 총알: 바깥 빛이 숨쉬듯 커졌다 작아진다
    const pulse = 0.5 + Math.sin(time * 14 + x * 0.05) * 0.5;
    strokeCircle(ctx, { x, y, radius: radius + 2 + pulse * 1.5 }, colors.glow, 2, 0.35 + pulse * 0.3);
  }
  if (colors.rim) fillCircle(ctx, { x, y, radius: radius + 1.2 }, colors.rim);
  fillCircle(ctx, { x, y, radius }, colors.body);
  fillCircle(ctx, { x, y, radius: radius * 0.45 }, colors.core);
}

export function drawBullets(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const { width, height } = PLAYER_BULLET_SIZE;
  for (const bullet of world.playerBullets) {
    fillBox(ctx, { x: bullet.x - width / 2, y: bullet.y - height / 2, width, height }, PLAYER, width / 2);
  }
  for (const bullet of world.enemyBullets) drawEnemyBullet(ctx, bullet, world.time);
}
