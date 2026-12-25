import type { Box } from '../action/collision';
import { ENEMY_SPECS, FROG_HOP_INTERVAL, FROG_HOP_SPEED, WASP_SWAY, WASP_SWAY_SPEED } from './enemy-specs';
import { GRAVITY } from './physics';
import type { JungleEnemy, JungleWorld } from './world';

// 적 움직임 (worklet): 두더지·딱정벌레는 정해진 범위를 오가고, 개구리는 제자리에서 통통, 말벌은 흔들리며 난다

// 적 몸 상자 (땅 적은 발 기준, 말벌은 가운데 기준)
export function enemyBox(enemy: JungleEnemy): Box {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  if (spec.flying) return { x: enemy.x - spec.width / 2, y: enemy.y - spec.height / 2, width: spec.width, height: spec.height };
  return { x: enemy.x - spec.width / 2, y: enemy.y - spec.height, width: spec.width, height: spec.height };
}

function stepWalker(enemy: JungleEnemy, dt: number): void {
  'worklet';
  enemy.x += enemy.vx * dt;
  if (enemy.x < enemy.minX) {
    enemy.x = enemy.minX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x > enemy.maxX) {
    enemy.x = enemy.maxX;
    enemy.vx = -Math.abs(enemy.vx);
  }
}

function stepFrog(enemy: JungleEnemy, dt: number): void {
  'worklet';
  enemy.timer += dt;
  if (enemy.y >= enemy.baseY && enemy.timer >= FROG_HOP_INTERVAL) {
    enemy.timer = 0;
    enemy.vy = -FROG_HOP_SPEED;
  }
  enemy.vy += GRAVITY * dt;
  enemy.y += enemy.vy * dt;
  if (enemy.y >= enemy.baseY) {
    enemy.y = enemy.baseY;
    enemy.vy = 0;
  }
}

function stepWasp(enemy: JungleEnemy, dt: number): void {
  'worklet';
  enemy.timer += dt;
  const offset = Math.sin(enemy.timer * WASP_SWAY_SPEED * Math.PI) * WASP_SWAY;
  if (enemy.axis === 'vertical') enemy.y = enemy.baseY + offset;
  else enemy.x = enemy.baseX + offset;
}

// 앵무새: 정해진 범위를 날아 오가며 살짝 오르내린다
function stepParrot(enemy: JungleEnemy, dt: number): void {
  'worklet';
  stepWalker(enemy, dt);
  enemy.y = enemy.baseY + Math.sin(enemy.timer * 3 + enemy.baseX) * 6;
}

export function updateEnemies(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) {
      // 쓰러진 적은 튕겨 날아가며 떨어진다
      enemy.defeatTime += dt;
      enemy.vy += GRAVITY * dt;
      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;
      continue;
    }
    if (enemy.kind === 'frog') stepFrog(enemy, dt);
    else if (enemy.kind === 'wasp') stepWasp(enemy, dt);
    else if (enemy.kind === 'parrot') {
      enemy.timer += dt;
      stepParrot(enemy, dt);
    }
    else stepWalker(enemy, dt);
  }
}
