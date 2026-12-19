import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { PLAYER_SIZE } from './physics';
import { playerScreenX } from './player';
import { drawRunnerSprite } from './draw-runner-sprite';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 달리는 사람 그리기 (도형): 몸, 머리, 눈, 팔다리. 달리는 동안 팔다리가 번갈아 움직인다.

const COLORS = {
  body: '#3c87f7',
  bodyDark: '#2a5fb0',
  skin: '#ffd2a8',
  eye: '#1b2333',
  shoe: '#e5484d',
  failed: '#9aa3b2',
};

// 다리가 한 번 오가는 데 달리는 거리
const STRIDE = 34;

export function drawRunner(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  // 부딪힌 뒤 무적 동안 깜빡인다
  if (world.invincible > 0 && Math.floor(world.invincible * 12) % 2 === 0) return;
  // 그림이 있으면 그림으로
  if (drawRunnerSprite(ctx, world, sprites)) return;

  const failed = world.phase === 'failed' || world.phase === 'down';
  const bodyColor = failed ? COLORS.failed : COLORS.body;
  const feetY = world.player.y;
  const onGround = world.player.grounded;
  const moving = world.walk !== 0 || (world.bike && world.shoes <= 0);
  const running = onGround && moving && (world.phase === 'running' || world.phase === 'cleared');
  // 준비 중에는 숨쉬듯 살짝 위아래로
  const bob = world.phase === 'ready' ? Math.sin(world.time * 4) * 1.5 : 0;
  // 다리 흔들림 (-1 ~ 1). 공중에서는 다리를 벌린 채로 둔다
  const swing = running ? Math.sin((world.distance / STRIDE) * Math.PI * 2) : onGround ? 0 : 0.8;

  const left = playerScreenX(world);
  const top = feetY - PLAYER_SIZE.height + bob;
  const centerX = left + PLAYER_SIZE.width / 2;

  // 다리 두 개 (앞뒤로 번갈아)
  const legTop = top + 30;
  const legLength = feetY - legTop;
  fillBox(ctx, { x: centerX - 7 + swing * 6, y: legTop, width: 6, height: legLength }, COLORS.bodyDark, 2);
  fillBox(ctx, { x: centerX + 1 - swing * 6, y: legTop, width: 6, height: legLength }, COLORS.bodyDark, 2);
  fillBox(ctx, { x: centerX - 9 + swing * 6, y: feetY - 4, width: 10, height: 5 }, COLORS.shoe, 2);
  fillBox(ctx, { x: centerX - 1 - swing * 6, y: feetY - 4, width: 10, height: 5 }, COLORS.shoe, 2);

  // 몸통과 팔
  fillBox(ctx, { x: left + 4, y: top + 14, width: PLAYER_SIZE.width - 8, height: 18 }, bodyColor, 5);
  fillBox(ctx, { x: centerX - 2 - swing * 7, y: top + 16, width: 5, height: 13 }, COLORS.skin, 2);

  // 머리와 눈 (실패하면 눈을 감은 일자 눈)
  fillCircle(ctx, { x: centerX + 2, y: top + 8, radius: 10 }, COLORS.skin);
  if (failed) {
    fillBox(ctx, { x: centerX + 4, y: top + 7, width: 6, height: 2 }, COLORS.eye);
  } else {
    fillCircle(ctx, { x: centerX + 7, y: top + 7, radius: 2 }, COLORS.eye);
  }
}
