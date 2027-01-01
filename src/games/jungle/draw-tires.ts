import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 고무 타이어 그림 (worklet): 보통·눌림·튐 세 칸이 한 줄. 반쯤 땅에 묻혀 있다
const TIRE_W = 78;
const TIRE_H = 42;
// 떠 있는 바위섬 그림: 윗면이 위에서 14줄 아래. 밟히면 살짝 가라앉는다
const ISLE_W = 112;
const ISLE_H = 96;
const ISLE_TOP = 14;
const SINK = 3;
const SINK_SECONDS = 0.14;
// 밟힌 뒤 눌린 시간, 튀어 오른 모습이 끝나는 시간
const SQUASH_SECONDS = 0.07;
const SPRING_SECONDS = 0.22;

export function drawTires(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.tires.length; i++) {
    const tire = world.tires[i];
    if (tire.x < world.cameraX - 40 || tire.x > world.cameraX + JUNGLE_WORLD_SIZE.width + 40) continue;
    const frame = tire.time < SQUASH_SECONDS ? 1 : tire.time < SPRING_SECONDS ? 2 : 0;
    const sink = tire.isle && tire.time < SINK_SECONDS ? SINK * (1 - tire.time / SINK_SECONDS) : 0;
    if (tire.isle) drawCell(ctx, sprites['tire-isle'], 0, 0, ISLE_W, ISLE_H, tire.x - ISLE_W / 2 / DOT, tire.y + sink - ISLE_TOP / DOT);
    drawCell(ctx, tire.isle ? sprites['tire-dusk'] : sprites.tire, frame * TIRE_W, 0, TIRE_W, TIRE_H, tire.x - TIRE_W / 2 / DOT, tire.y + sink + 1 - TIRE_H / DOT);
  }
  ctx.paint.setAntiAlias(true);
}
