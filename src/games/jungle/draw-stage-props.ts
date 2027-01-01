import { fillPolygon, type DrawContext } from '../action/drawing';
import { DOT, drawCell, drawStanding } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import { nearDoor } from './secret-doors';
import type { JungleSprites } from './sprites';
import { groundTopAt } from './terrain';
import type { JungleWorld } from './world';

// 정글 월드 소품 (worklet, 2026-12-31): 통나무집·비밀의 방 문·깃발·표지판·결승 바위산

// 통나무집 그림: 문 가운데 123줄, 마루 122줄, 땅 160줄
const CABIN_DOOR = 123;
const CABIN_FLOOR = 122;
// 바위산 그림: 문 가운데 122줄, 땅 368줄
const FINISH_DOOR = 122;
const FINISH_GROUND = 368;
// 호박빛 동굴 출구 그림: 문 가운데 100줄, 땅 225줄
const EXIT_DOOR = 100;
const EXIT_GROUND = 225;

function inView(world: JungleWorld, x: number, margin: number): boolean {
  'worklet';
  return x > world.cameraX - margin && x < world.cameraX + JUNGLE_WORLD_SIZE.width + margin;
}

// 땅보다 먼저: 결승 바위산 (땅 띠가 앞을 덮게)
export function drawFinishMountain(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const x = world.level.finish;
  if (!inView(world, x, 280)) return;
  const y = groundTopAt(world.level.ground, x) ?? 215;
  if (world.level.scene === 'lair') {
    drawStanding(ctx, sprites['door-rock'], x, y + 2);
    return;
  }
  if (world.level.scene === 'amber' || world.level.scene === 'mine') {
    const exit = sprites['amber-exit'];
    if (exit) drawCell(ctx, exit, 0, 0, exit.width(), exit.height(), x - EXIT_DOOR / DOT, y - EXIT_GROUND / DOT);
    return;
  }
  const image = sprites['finish-cave'];
  if (image) drawCell(ctx, image, 0, 0, image.width(), image.height(), x - FINISH_DOOR / DOT, y - FINISH_GROUND / DOT);
}

export function drawDoors(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.doors.length; i++) {
    const door = world.doors[i];
    if (!inView(world, door.x, 160)) continue;
    if (door.look === 'cabin') {
      const image = sprites.cabin;
      if (image) drawCell(ctx, image, 0, 0, image.width(), image.height(), door.x - CABIN_DOOR / DOT, door.y - CABIN_FLOOR / DOT);
    } else {
      drawStanding(ctx, sprites[door.look === 'rock' ? 'door-rock' : door.look === 'cave' ? 'door-cave' : 'door-tree'], door.x, door.y + 2);
    }
    // 앞에 서면 위로 밀라는 화살표가 통통 뛴다
    if (nearDoor(world, i)) {
      const y = door.y - 72 + Math.sin(world.time * 7) * 3;
      fillPolygon(ctx, [[door.x - 9, y + 11], [door.x, y - 1], [door.x + 9, y + 11]], '#4a2808');
      fillPolygon(ctx, [[door.x - 6, y + 9], [door.x, y + 2], [door.x + 6, y + 9]], '#ffdc5a');
    }
  }
}

export function drawStageFlags(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const flags = world.level.checkpoints;
  for (let i = 0; i < flags.length; i++) {
    if (!inView(world, flags[i], 40)) continue;
    const image = sprites[world.checkpointX >= flags[i] ? 'flag-gold' : 'flag-red'];
    const y = (groundTopAt(world.level.ground, flags[i]) ?? 215) + 1;
    if (image) drawCell(ctx, image, 0, 0, image.width(), image.height(), flags[i] - 6 / DOT, y - image.height() / DOT);
  }
  if (world.level.scene === 'lair') return;
  const signX = world.level.finish - 95;
  if (inView(world, signX, 40)) drawStanding(ctx, sprites.sign, signX, (groundTopAt(world.level.ground, signX) ?? 215) + 2);
}
