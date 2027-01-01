import { fillBox, fillCircle, strokeLine, type DrawContext } from '../action/drawing';
import { BONUS_DOOR_HEIGHT } from './bonus-room';
import { DOT, drawCell } from './dots';
import type { JungleSprites } from './sprites';
import { pieceTop } from './terrain';
import type { JungleWorld } from './world';

// 깨지는 벽(금 간 바위), 부순 뒤 보너스 방 입구, 보스 문 (코드 그림)

const ROCK = '#9a9184';
const ROCK_DARK = '#6e665b';
const CRACK = '#4a443c';

// 절벽 옆면 그림 크기 (점)
const CLIFF_W = 60;
const CLIFF_H = 72;
const AMBER_HOLE_W = 66;
const AMBER_HOLE_H = 80;
// 광산: 덧댄 널빤지, 부서진 굴
const MINE_CRACK_W = 62;
const MINE_CRACK_H = 78;
const MINE_HOLE_W = 76;
const MINE_HOLE_H = 94;

// 벽 아래 원래 땅 높이 (벽 조각은 빼고)
function groundUnder(world: JungleWorld, x: number): number {
  'worklet';
  let top = 215;
  let found = false;
  for (let k = 0; k < world.level.ground.length; k++) {
    const piece = world.level.ground[k];
    if (piece.wall !== undefined) continue;
    if (x < piece.x || x > piece.x + piece.width) continue;
    const height = pieceTop(piece, x);
    if (!found || height < top) top = height;
    found = true;
  }
  return top;
}

// 비밀의 방에서 뚫고 나온 굴 (절벽 오른쪽 옆면이라 좌우를 뒤집는다)
function drawBlastHole(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const blast = world.blast;
  if (!blast || blast.wait > 0) return;
  const floor = groundUnder(world, blast.x + 2) + 1;
  drawCell(ctx, sprites['amber-hole'], 0, 0, AMBER_HOLE_W, AMBER_HOLE_H, blast.x - AMBER_HOLE_W / DOT, floor - AMBER_HOLE_H / DOT, { flip: true });
}

export function drawWalls(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  drawBlastHole(ctx, world, sprites);
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    // 정글 월드의 보스 문은 draw-lair.ts
    if (wall.gate && world.level.scene) continue;
    if (wall.x + wall.width < world.cameraX - 20 || wall.x > world.cameraX + 620) continue;
    const base = wall.top;
    if (wall.cliff) {
      // 계단식 절벽 옆면: 금 간 바위 → 부수면 굴 입구 (들어갔다 나온 뒤에도 뚫린 채로)
      const floor = groundUnder(world, wall.x - 2) + 1;
      if (world.level.scene === 'mine') {
        if (wall.broken) drawCell(ctx, sprites['mine-hole'], 0, 0, MINE_HOLE_W, MINE_HOLE_H, wall.x - 1 / DOT, floor - 1 - (MINE_HOLE_H - 2) / DOT);
        else drawCell(ctx, sprites['mine-crack'], 0, 0, MINE_CRACK_W, MINE_CRACK_H, wall.x + 1 / DOT, floor - 1 - 80 / DOT);
        continue;
      }
      if (world.level.scene === 'amber' && wall.broken) drawCell(ctx, sprites['amber-hole'], 0, 0, AMBER_HOLE_W, AMBER_HOLE_H, wall.x, floor - AMBER_HOLE_H / DOT);
      else {
        const name = wall.broken ? 'cliff-hole' : world.level.scene === 'amber' ? 'amber-crack' : 'cliff-crack';
        drawCell(ctx, sprites[name], 0, 0, CLIFF_W, CLIFF_H, wall.x, floor - CLIFF_H / DOT);
      }
      continue;
    }
    if (wall.broken) {
      // 보너스 방 입구 (아직 안 들어간 방만, 반짝인다)
      if (wall.bonus < 0 || world.bonusUsed[wall.bonus]) continue;
      const floor = groundUnder(world, wall.x + wall.width / 2);
      const cx = wall.x + wall.width / 2;
      fillBox(ctx, { x: cx - 13, y: floor - BONUS_DOOR_HEIGHT, width: 26, height: BONUS_DOOR_HEIGHT }, '#2a1d12', 12);
      const glow = 0.5 + Math.sin(world.time * 5) * 0.3;
      fillCircle(ctx, { x: cx, y: floor - BONUS_DOOR_HEIGHT - 8, radius: 5 }, `rgba(255, 210, 63, ${glow})`);
      continue;
    }
    const height = groundUnder(world, wall.x + wall.width / 2) - base;
    if (wall.gate) {
      // 보스 문: 굵은 나무 기둥 울타리
      for (let x = wall.x; x < wall.x + wall.width; x += 10) {
        fillBox(ctx, { x, y: base, width: 8, height }, '#7a5a3a', 3);
      }
      fillBox(ctx, { x: wall.x - 2, y: base + 30, width: wall.width + 4, height: 6 }, '#5a3e24');
      fillBox(ctx, { x: wall.x - 2, y: base + height - 50, width: wall.width + 4, height: 6 }, '#5a3e24');
      continue;
    }
    if (world.level.scene) {
      // 도트로 쌓은 바위
      const rows = Math.min(200, (height + 3) * DOT);
      drawCell(ctx, sprites.rocks, 4, 200 - rows, 50, rows, wall.x - 1.5, base);
    } else {
      fillBox(ctx, { x: wall.x, y: base, width: wall.width, height }, ROCK, 5);
      fillBox(ctx, { x: wall.x, y: base + height - 8, width: wall.width, height: 8 }, ROCK_DARK, 3);
    }
    // 금 (부술 수 있다는 표시)
    const cx = wall.x + wall.width / 2;
    strokeLine(ctx, { x: cx - 2, y: base + 4 }, { x: cx + 4, y: base + height * 0.4 }, CRACK, 2);
    strokeLine(ctx, { x: cx + 4, y: base + height * 0.4 }, { x: cx - 5, y: base + height * 0.75 }, CRACK, 2);
    strokeLine(ctx, { x: cx + 4, y: base + height * 0.4 }, { x: cx + 11, y: base + height * 0.55 }, CRACK, 1.5);
  }
}
