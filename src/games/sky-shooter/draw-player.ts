import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { PLAYER_BULLET_OFFSET_X, PLAYER_SIZE } from './physics';
import type { SkyShooterWorld } from './world';

// 내 비행기 그리기 (도형): 날개, 몸통, 조종석, 꼬리 불꽃, 총구 불꽃. 위쪽을 향한다.

const COLORS = {
  body: '#3c87f7',
  wing: '#2a5fb0',
  cockpit: '#bfe6ff',
  flame: '#ffb224',
  flameCore: '#fff3c4',
  muzzle: '#fff3c4',
};

export function drawPlayer(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  // 격추되면 그리지 않는다 (폭발 조각만 남음)
  if (world.phase === 'failed') return;
  // 맞은 뒤 무적 동안 깜빡인다
  if (world.invincible > 0 && Math.floor(world.invincible * 12) % 2 === 0) return;

  const { x, y } = world.player;
  // 꼬리 불꽃이 흔들린다
  const flame = 8 + Math.abs(Math.sin(world.time * 30)) * 7;
  fillPolygon(ctx, [[x - 6, y + 15], [x + 6, y + 15], [x, y + 15 + flame]], COLORS.flame);
  fillPolygon(ctx, [[x - 3, y + 15], [x + 3, y + 15], [x, y + 15 + flame * 0.6]], COLORS.flameCore);

  // 큰 날개와 꼬리 날개
  fillPolygon(
    ctx,
    [[x, y - 8], [x + 18, y + 8], [x + 18, y + 13], [x, y + 7], [x - 18, y + 13], [x - 18, y + 8]],
    COLORS.wing
  );
  fillPolygon(ctx, [[x, y + 8], [x + 9, y + 17], [x - 9, y + 17]], COLORS.wing);

  // 몸통과 조종석
  fillBox(ctx, { x: x - 6, y: y - 20, width: 12, height: 36 }, COLORS.body, 6);
  fillCircle(ctx, { x, y: y - 8, radius: 4 }, COLORS.cockpit);

  // 쏜 순간 양쪽 총구가 번쩍인다
  if (world.muzzle > 0 && world.phase === 'running') {
    const muzzleY = y - PLAYER_SIZE.height / 2;
    fillCircle(ctx, { x: x - PLAYER_BULLET_OFFSET_X, y: muzzleY, radius: 5 }, COLORS.muzzle);
    fillCircle(ctx, { x: x + PLAYER_BULLET_OFFSET_X, y: muzzleY, radius: 5 }, COLORS.muzzle);
  }
}
