import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { ENEMY_BULLET_RADIUS, PLAYER_BULLET_SIZE } from './physics';
import type { SkyShooterWorld } from './world';

// 총알 그리기: 내 총알(노란 막대), 적 총알(분홍 구슬, 어두운 배경에서 잘 보이게 흰 가운데)

const COLORS = {
  player: '#ffe066',
  enemy: '#ff5d8f',
  enemyCore: '#ffffff',
};

export function drawBullets(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const { width, height } = PLAYER_BULLET_SIZE;
  for (const bullet of world.playerBullets) {
    fillBox(ctx, { x: bullet.x - width / 2, y: bullet.y - height / 2, width, height }, COLORS.player, width / 2);
  }
  for (const bullet of world.enemyBullets) {
    fillCircle(ctx, { x: bullet.x, y: bullet.y, radius: ENEMY_BULLET_RADIUS }, COLORS.enemy);
    fillCircle(ctx, { x: bullet.x, y: bullet.y, radius: ENEMY_BULLET_RADIUS * 0.45 }, COLORS.enemyCore);
  }
}
