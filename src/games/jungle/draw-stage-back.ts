import { fillBox, type DrawContext } from '../action/drawing';
import { DOT, tileArea, stretchTop } from './dots';
import { drawRainBack } from './draw-rain';
import type { SceneMood } from './level';
import { JUNGLE_WORLD_SIZE } from './physics';
import { clearShade, inDarkRoom, setShade, SHADE } from './room-shade';
import type { JungleSprites } from './sprites';
import type { StageSpriteName } from './stage-sprites';
import type { JungleWorld } from './world';

// 정글 월드 도트 배경 (worklet, 2026-12-31): 먼 하늘·산 한 겹과 가까운 숲 한 겹이 다른 빠르기로 움직인다.
// 코스에 nightFrom이 있으면 그 자리부터 비 오는 밤으로 서서히 바뀌고 (지금 쓰는 코스는 없음, 다른 월드에서 쓸 예정), 비밀의 방은 보라 동굴

type Layers = { far: StageSpriteName; near: StageSpriteName | null; top: string; bottom: string };

const LAYERS: Record<SceneMood | 'night' | 'cave' | 'violet' | 'mineRoom', Layers> = {
  day: { far: 'far-day', near: 'near-day', top: '#3a4a8c', bottom: '#0c191a' },
  gold: { far: 'far-gold', near: 'near-gold', top: '#46508e', bottom: '#0c191a' },
  forest: { far: 'far-forest', near: 'near-forest', top: '#0b1a18', bottom: '#0c191b' },
  dusk: { far: 'far-dusk', near: 'near-dusk', top: '#17173f', bottom: '#0c191a' },
  night: { far: 'far-night', near: 'near-night', top: '#05060f', bottom: '#08111d' },
  amber: { far: 'far-amber', near: 'near-amber', top: '#060405', bottom: '#090606' },
  mine: { far: 'mine-far', near: null, top: '#0b0909', bottom: '#0b0909' },
  mineRoom: { far: 'mine-room-far', near: null, top: '#0d0907', bottom: '#0d0907' },
  lair: { far: 'far-lair', near: null, top: '#17110f', bottom: '#211814' },
  violet: { far: 'far-violet', near: 'near-violet', top: '#06050c', bottom: '#06060b' },
  cave: { far: 'far-cave', near: null, top: '#0a0810', bottom: '#110b1a' },
};

// 그림에서 보통 땅(215)이 놓이는 줄
const GROUND_ROW = 621;
const LAYER_TOP = 215 - GROUND_ROW / DOT;
const FAR_RATE = 0.12;
const NEAR_RATE = 0.36;
// 대포통이 쏘는 대로 화면이 움직이는 광산 방: 바로 뒤의 나무 격자라 많이 흐른다
const LATTICE_RATE = 0.65;
const SIDE = 140;
const TALL = 700;
// 밤으로 바뀌는 데 걸리는 거리
const NIGHT_FADE = 260;

// 지금 밤인 정도 (0~1)
export function nightAmount(world: JungleWorld): number {
  'worklet';
  if (world.bonusRoom >= 0) return 0;
  return Math.max(0, Math.min(1, (world.cameraX - world.level.nightFrom) / NIGHT_FADE));
}

function drawLayers(ctx: DrawContext, sprites: JungleSprites, layers: Layers, cameraX: number, cameraY: number, alpha: number, dark = false): void {
  'worklet';
  const left = -SIDE;
  const right = JUNGLE_WORLD_SIZE.width + SIDE;
  if (alpha >= 1) {
    fillBox(ctx, { x: left, y: -TALL, width: right - left, height: TALL + 100 }, layers.top);
    fillBox(ctx, { x: left, y: 100, width: right - left, height: TALL }, layers.bottom);
  }
  if (dark) setShade(ctx, SHADE.far);
  // 광산 바위벽은 위아래로도 이어진다 (깊은 구덩이 밑까지)
  if (layers.far === 'mine-far' || layers.far === 'mine-room-far') {
    const lattice = layers.far === 'mine-room-far';
    tileArea(ctx, sprites[layers.far], left, -SIDE * 2, right, TALL, -cameraX * (lattice ? LATTICE_RATE : FAR_RATE), LAYER_TOP - cameraY * (lattice ? LATTICE_RATE : 0.15));
    return;
  }
  tileArea(ctx, sprites[layers.far], left, 0, right, 1, -cameraX * FAR_RATE, LAYER_TOP - cameraY * 0.15, false, alpha);
  // 깊은 숲: 가까운 그림 위쪽은 어두운 지붕으로 덮는다
  if (layers.near === 'near-forest') fillBox(ctx, { x: left, y: -TALL, width: right - left, height: TALL + LAYER_TOP - cameraY * 0.4 + 1 }, layers.top);
  // 동굴: 높이 올라가도 윗선이 안 보이게 두 그림의 맨 윗줄을 위로 늘인다
  if (layers.near === 'near-amber' || layers.near === 'near-violet') {
    stretchTop(ctx, sprites[layers.far], left, right, -cameraX * FAR_RATE, LAYER_TOP - cameraY * 0.15 + 0.5, 400);
    if (dark) setShade(ctx, SHADE.near);
    stretchTop(ctx, sprites[layers.near], left, right, -cameraX * NEAR_RATE, LAYER_TOP - cameraY * 0.4 + 0.5, 400);
  }
  if (layers.near) tileArea(ctx, sprites[layers.near], left, 0, right, 1, -cameraX * NEAR_RATE, LAYER_TOP - cameraY * 0.4, false, alpha);
  if (dark) clearShade(ctx);
}

export function drawStageBack(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  ctx.paint.setAntiAlias(false);
  if (world.bonusRoom >= 0) {
    if (world.level.scene === 'amber') drawLayers(ctx, sprites, LAYERS.violet, world.cameraX - world.level.bonusRooms[world.bonusRoom].x, world.cameraY, 1, inDarkRoom(world));
    else if (world.level.scene === 'mine') drawLayers(ctx, sprites, LAYERS.mineRoom, world.cameraX - world.level.bonusRooms[world.bonusRoom].x, world.cameraY, 1);
    else drawLayers(ctx, sprites, LAYERS.cave, world.cameraX, 0, 1);
  } else {
    const night = nightAmount(world);
    const mood = world.level.scene ?? 'day';
    if (night < 1) drawLayers(ctx, sprites, LAYERS[mood], world.cameraX, world.cameraY, 1);
    if (night > 0) {
      drawLayers(ctx, sprites, LAYERS.night, world.cameraX, world.cameraY, night);
      drawRainBack(ctx, world, sprites, night);
    }
  }
  ctx.paint.setAntiAlias(true);
}
