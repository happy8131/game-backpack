import { circleBoxOverlap, clamp, shrinkBox } from '../collision';
import type { TouchInput } from '../touch-input';
import { SANDBOX_WORLD_SIZE, type SandboxEvent, type SandboxWorld } from './world';

const SPAWN_EVERY_SECONDS = 0.55;
const BLOCK_SIZE = { min: 30, max: 70 };
const BLOCK_SPEED = { min: 160, max: 280 };
// 블록 판정을 그림보다 이만큼 작게 한다
const HIT_INSET = 3;

// 개발용 시험 화면의 한 프레임: 드래그 이동, 블록 생성·낙하, 충돌
export function stepSandbox(world: SandboxWorld, dt: number, touch: TouchInput, events: SandboxEvent[]): void {
  'worklet';
  const { width, height } = SANDBOX_WORLD_SIZE;
  const { player } = world;

  // 드래그한 만큼 공을 옮긴다 (손가락이 공을 가리지 않게 상대 이동)
  player.x = clamp(player.x + touch.dragX, player.radius, width - player.radius);
  player.y = clamp(player.y + touch.dragY, player.radius, height - player.radius);
  if (touch.presses > 0) {
    world.pressPulse = 0.15;
    events.push('press');
  }

  // 일정 간격으로 위에서 블록을 만든다
  world.spawnIn -= dt;
  if (world.spawnIn <= 0) {
    world.spawnIn += SPAWN_EVERY_SECONDS;
    const size = BLOCK_SIZE.min + Math.random() * (BLOCK_SIZE.max - BLOCK_SIZE.min);
    world.blocks.push({
      x: Math.random() * (width - size),
      y: -size,
      width: size,
      height: size,
      speed: BLOCK_SPEED.min + Math.random() * (BLOCK_SPEED.max - BLOCK_SPEED.min),
    });
  }

  // 블록을 떨어뜨리고, 공에 닿거나 화면 아래로 나간 블록은 없앤다
  const remaining = [];
  for (const block of world.blocks) {
    block.y += block.speed * dt;
    if (circleBoxOverlap(player, shrinkBox(block, HIT_INSET))) {
      world.hitFlash = 0.3;
      events.push('hit');
      continue;
    }
    if (block.y < height) remaining.push(block);
  }
  world.blocks = remaining;

  world.hitFlash = Math.max(0, world.hitFlash - dt);
  world.pressPulse = Math.max(0, world.pressPulse - dt);
}
