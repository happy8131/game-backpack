import { hurtPlayer } from './damage';
import { PARROT_SPIT_INTERVAL, PARROT_SPIT_RANGE, SEED_LIFE, SEED_RADIUS, SEED_SPEED } from './enemy-specs';
import { carryRadius } from './carry-specs';
import { JUNGLE_WORLD_SIZE } from './physics';
import { groundTopAt } from './terrain';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// 앵무새 씨앗 (worklet, 19-3c1): 앵무새가 주인공 쪽으로 씨앗을 뱉는다.
// 씨앗은 곧게 날아가 땅에 닿으면 사라지고, 몸에 맞으면 다친다. 코코넛(짝 상자)을 들고 있으면 방패가 되어 막힌다

// 화면 안의 앵무새가 가까이 있으면 씨앗을 뱉는다
function spitSeeds(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive || enemy.kind !== 'parrot') continue;
    if (enemy.timer < PARROT_SPIT_INTERVAL) continue;
    const dx = player.x - enemy.x;
    const dy = player.y - 15 - enemy.y;
    if (Math.abs(dx) > PARROT_SPIT_RANGE) continue;
    if (enemy.x < world.cameraX || enemy.x > world.cameraX + JUNGLE_WORLD_SIZE.width) continue;
    enemy.timer = 0;
    const length = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    world.seeds.push({ x: enemy.x, y: enemy.y + 4, vx: (dx / length) * SEED_SPEED, vy: (dy / length) * SEED_SPEED, life: SEED_LIFE });
    events.push({ type: 'spit' });
  }
}

export function updateSeeds(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  spitSeeds(world, events);
  const player = world.player;
  const body = playerBox(world);
  const held = player.carrying >= 0 ? world.coconuts[player.carrying] : null;
  const kept = [];
  for (let i = 0; i < world.seeds.length; i++) {
    const seed = world.seeds[i];
    seed.x += seed.vx * dt;
    seed.y += seed.vy * dt;
    seed.life -= dt;
    if (seed.life <= 0) continue;
    const top = groundTopAt(world.level.ground, seed.x);
    if (top !== null && seed.y >= top) continue;
    // 든 코코넛이 막는다
    if (held) {
      const hx = held.x - seed.x;
      const hy = held.y - seed.y;
      const reach = carryRadius(held.kind) + SEED_RADIUS;
      if (hx * hx + hy * hy < reach * reach) continue;
    }
    const hit =
      seed.x + SEED_RADIUS > body.x &&
      seed.x - SEED_RADIUS < body.x + body.width &&
      seed.y + SEED_RADIUS > body.y &&
      seed.y - SEED_RADIUS < body.y + body.height;
    if (hit && player.mode !== 'cannon') {
      if (held) events.push({ type: 'bounce' });
      else if (world.invincible <= 0 && player.mode !== 'launched') hurtPlayer(world, events);
      continue;
    }
    kept.push(seed);
  }
  world.seeds = kept;
}
