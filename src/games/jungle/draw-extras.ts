import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { SEED_RADIUS } from './enemy-specs';
import { LETTER_RADIUS } from './letters';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleWorld } from './world';

// 글자 조각·씨앗·보너스 방 남은 시간 (코드 그림)

// 글자 조각: 반짝이는 금빛 메달. 몇 번째 글자인지 점으로 (위 막대에 정·글·모·험 글자로 보인다)
export function drawLetters(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.letters.length; i++) {
    const letter = world.letters[i];
    if (letter.taken) continue;
    if (letter.x < world.cameraX - 20 || letter.x > world.cameraX + 620) continue;
    const y = letter.y + Math.sin(world.time * 3 + i) * 3;
    const squash = Math.abs(Math.cos(world.time * 2.5 + i));
    const r = LETTER_RADIUS;
    fillBox(ctx, { x: letter.x - r * squash, y: y - r, width: r * 2 * squash + 0.5, height: r * 2 }, '#ffb300', r);
    fillBox(ctx, { x: letter.x - (r - 2.5) * squash, y: y - r + 2.5, width: (r - 2.5) * 2 * squash + 0.5, height: (r - 2.5) * 2 }, '#ffe066', r);
    for (let k = 0; k <= i; k++) {
      fillCircle(ctx, { x: letter.x + (k - i / 2) * 4 * squash, y, radius: 1.4 }, '#b36b00');
    }
  }
}

export function drawSeeds(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.seeds.length; i++) {
    const seed = world.seeds[i];
    fillCircle(ctx, { x: seed.x, y: seed.y, radius: SEED_RADIUS }, '#6b4a1e');
    fillCircle(ctx, { x: seed.x - 1, y: seed.y - 1, radius: 1.4 }, '#c9a06a');
  }
}

// 보너스 방 남은 시간 막대 (화면 기준)
export function drawBonusTimer(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const total = world.level.bonusRooms[world.bonusRoom].seconds;
  const width = 150;
  const x = (JUNGLE_WORLD_SIZE.width - width) / 2;
  fillBox(ctx, { x: x - 3, y: 8, width: width + 6, height: 12 }, 'rgba(0,0,0,0.45)', 6);
  fillBox(ctx, { x, y: 11, width: Math.max(0, (width * world.bonusTime) / total), height: 6 }, '#ffd23f', 3);
}
