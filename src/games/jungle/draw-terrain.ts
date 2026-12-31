import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE } from './physics';
import { pieceTop } from './terrain';
import type { JungleWorld } from './world';

// 땅·발판·깃발·결승 (코드 그림). 좌표는 코스 좌표 (화면 이동은 draw.ts에서)

const DIRT = '#8a5a2b';
const DIRT_DARK = '#6b4220';
const GRASS = '#4caf3c';
const GRASS_LIGHT = '#7dd35a';
const PLANK = '#b07a3e';
const PLANK_DARK = '#84562a';
// 동굴 (19-3c2): 회색 바위와 이끼
const ROCK = '#5b5560';
const ROCK_DARK = '#433e48';
const MOSS = '#6f8a5a';
const MOSS_LIGHT = '#8fa874';
const RAIL = '#9a9aa6';
// 폭포 (19-3c3): 젖은 돌과 짙은 풀
const STONE = '#7a7468';
const STONE_DARK = '#5f5a50';
const WET_GRASS = '#3e9a52';
const WET_GRASS_LIGHT = '#6cc27a';
const TIE = '#6b4a2e';
// 눈 산 (19-3c4): 회청색 바위와 눈, 얼음은 하늘색에 반짝이
const SNOW_ROCK = '#7d8796';
const SNOW_ROCK_DARK = '#636c7a';
const SNOW = '#eef5fb';
const SNOW_LIGHT = '#ffffff';
const ICE = '#a9dcf3';
const ICE_LIGHT = '#dff4ff';

export function drawGround(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const left = world.cameraX - 20;
  const right = world.cameraX + JUNGLE_WORLD_SIZE.width + 60;
  const ground = world.level.ground;
  const cave = world.level.theme === 'cave';
  const falls = world.level.theme === 'waterfall';
  const snow = world.level.theme === 'snow';
  const body = cave ? ROCK : falls ? STONE : snow ? SNOW_ROCK : DIRT;
  const spots = cave ? ROCK_DARK : falls ? STONE_DARK : snow ? SNOW_ROCK_DARK : DIRT_DARK;
  const top = cave ? MOSS : falls ? WET_GRASS : snow ? SNOW : GRASS;
  const topLight = cave ? MOSS_LIGHT : falls ? WET_GRASS_LIGHT : snow ? SNOW_LIGHT : GRASS_LIGHT;
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (piece.x + piece.width < left || piece.x > right) continue;
    // 깨지는 벽은 draw-walls에서 바위로 그린다
    if (piece.wall !== undefined) continue;
    // 세로 화면에서 게임판 아래 남는 곳까지 흙으로
    const height = JUNGLE_WORLD_SIZE.height - piece.top + DRAW_BLEED;
    fillBox(ctx, { x: piece.x, y: piece.top, width: piece.width, height }, body);
    // 흙·바위 무늬
    for (let x = piece.x + 14; x < piece.x + piece.width - 8; x += 38) {
      fillCircle(ctx, { x, y: piece.top + 26 + ((x * 7) % 17), radius: 3 }, spots);
    }
    if (world.level.cart) {
      // 수레 판: 침목과 레일
      for (let x = piece.x + 6; x < piece.x + piece.width - 4; x += 16) {
        fillBox(ctx, { x, y: piece.top - 2, width: 8, height: 5 }, TIE);
      }
      fillBox(ctx, { x: piece.x, y: piece.top - 4, width: piece.width, height: 3 }, RAIL);
      continue;
    }
    if (piece.ice) {
      // 얼음: 두꺼운 하늘색 윗면과 반짝이
      fillBox(ctx, { x: piece.x, y: piece.top, width: piece.width, height: 10 }, ICE);
      fillBox(ctx, { x: piece.x, y: piece.top, width: piece.width, height: 3 }, ICE_LIGHT);
      for (let x = piece.x + 18; x < piece.x + piece.width - 10; x += 46) {
        fillBox(ctx, { x, y: piece.top + 4, width: 14, height: 2 }, ICE_LIGHT, 1);
      }
      continue;
    }
    fillBox(ctx, { x: piece.x, y: piece.top, width: piece.width, height: 8 }, top);
    fillBox(ctx, { x: piece.x, y: piece.top, width: piece.width, height: 3 }, topLight);
  }
  const platforms = world.level.platforms;
  for (let i = 0; i < platforms.length; i++) {
    const plat = platforms[i];
    if (plat.x + plat.width < left || plat.x > right) continue;
    fillBox(ctx, { x: plat.x, y: plat.y, width: plat.width, height: 9 }, PLANK, 3);
    fillBox(ctx, { x: plat.x, y: plat.y + 6, width: plat.width, height: 3 }, PLANK_DARK, 2);
  }
}

// 깃발 (지난 깃발은 노란 깃발), 결승 문
export function drawFlags(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const flags = world.level.checkpoints;
  for (let i = 0; i < flags.length; i++) {
    const x = flags[i];
    let top = 215;
    for (let k = 0; k < world.level.ground.length; k++) {
      const piece = world.level.ground[k];
      if (x >= piece.x && x <= piece.x + piece.width) top = pieceTop(piece, x);
    }
    const passed = world.checkpointX >= x;
    fillBox(ctx, { x: x - 1.5, y: top - 46, width: 3, height: 46 }, '#5a4a3a');
    fillPolygon(ctx, [[x + 1.5, top - 46], [x + 24, top - 39], [x + 1.5, top - 32]], passed ? '#ffd23f' : '#e5484d');
  }
  const finish = world.level.finish;
  fillBox(ctx, { x: finish - 4, y: 215 - 70, width: 8, height: 70 }, '#7a5a3a');
  fillBox(ctx, { x: finish + 36, y: 215 - 70, width: 8, height: 70 }, '#7a5a3a');
  fillBox(ctx, { x: finish - 8, y: 215 - 80, width: 56, height: 14 }, '#ffd23f', 4);
  fillCircle(ctx, { x: finish + 20, y: 215 - 73, radius: 4 }, '#e5484d');
}
