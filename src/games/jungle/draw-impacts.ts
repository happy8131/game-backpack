import type { DrawContext } from '../action/drawing';
import { drawFrame } from './dots';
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

export function drawImpacts(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.impacts.length; i++) {
    const spot = world.impacts[i];
    let frame = 0;
    if (spot.big) while (frame < RAM_ENDS.length && spot.time >= RAM_ENDS[frame]) frame++;
    else frame = spot.time >= STOMP_GROW && spot.time < STOMP_SHRINK ? 1 : 0;
    drawFrame(ctx, sprites['hit-burst'], frame, FRAMES, spot.x, spot.y);
  }
}
