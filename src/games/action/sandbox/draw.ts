import { fillBackground, fillBox, fillCircle, type DrawContext } from '../drawing';
import { SANDBOX_WORLD_SIZE, type SandboxWorld } from './world';

const COLORS = {
  background: '#1b2333',
  block: '#f5a623',
  player: '#3c87f7',
  playerHit: '#e5484d',
};

// 개발용 시험 화면 그리기 (도형으로)
export function drawSandbox(ctx: DrawContext, world: SandboxWorld): void {
  'worklet';
  fillBackground(ctx, SANDBOX_WORLD_SIZE.width, SANDBOX_WORLD_SIZE.height, COLORS.background);
  for (const block of world.blocks) {
    fillBox(ctx, block, COLORS.block, 6);
  }
  const { player } = world;
  const pulse = 1 + world.pressPulse * 2;
  fillCircle(
    ctx,
    { x: player.x, y: player.y, radius: player.radius * pulse },
    world.hitFlash > 0 ? COLORS.playerHit : COLORS.player
  );
}
