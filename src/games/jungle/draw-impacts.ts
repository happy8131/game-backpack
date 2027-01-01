import type { DrawContext } from '../action/drawing';
import { DOT, drawCell, drawFrame } from './dots';
import { RAM_BURST_SECONDS, WALL_SMOKE_SECONDS } from './impacts';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 부딪힌 자리의 별 (worklet). 여섯 칸: 하얗게 번쩍 둘 → 속 빈 별 셋 → 조각
// 만드는 도구: preview/jungle/codixel/tools/stage/burst.js
const FRAMES = 6;
// 들이받기: 칸마다 끝나는 시간
const RAM_ENDS = [0.05, 0.16, 0.22, 0.28, 0.33] as const;
// 밟기: 앞의 하얀 두 칸만 커졌다 작아진다
const STOMP_GROW = 0.05;
const STOMP_SHRINK = 0.12;

// 벽이 뚫릴 때의 연기·쇳조각: 열네 칸, 부딪힌 자리가 그림 안의 이 점
const WALL_FRAMES = 14;
const SMOKE = { w: 120, h: 100, x: 60, y: 62 };
const SHARDS = { w: 220, h: 120, x: 110, y: 84 };

export function drawImpacts(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.impacts.length; i++) {
    const spot = world.impacts[i];
    if (spot.wall !== 'none') {
      const step = Math.min(WALL_FRAMES - 1, Math.floor((spot.time / WALL_SMOKE_SECONDS) * WALL_FRAMES));
      ctx.paint.setAntiAlias(false);
      drawCell(ctx, sprites['wall-smoke'], step * SMOKE.w, 0, SMOKE.w, SMOKE.h, spot.x - SMOKE.x / DOT, spot.y - SMOKE.y / DOT);
      if (spot.wall !== 'smoke') drawCell(ctx, sprites[spot.wall === 'iron' ? 'iron-shards' : 'wood-shards'], step * SHARDS.w, 0, SHARDS.w, SHARDS.h, spot.x - SHARDS.x / DOT, spot.y - SHARDS.y / DOT);
      ctx.paint.setAntiAlias(true);
      if (spot.time >= RAM_BURST_SECONDS) continue;
    }
    let frame = 0;
    if (spot.big) while (frame < RAM_ENDS.length && spot.time >= RAM_ENDS[frame]) frame++;
    else frame = spot.time >= STOMP_GROW && spot.time < STOMP_SHRINK ? 1 : 0;
    drawFrame(ctx, sprites['hit-burst'], frame, FRAMES, spot.x, spot.y);
  }
}
