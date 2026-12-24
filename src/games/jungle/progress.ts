import { spawnConfetti } from '../action/particles';
import { FALL_LIMIT, FRUIT_POINTS, FRUIT_RADIUS, JUNGLE_WORLD_SIZE, PLAYER_HEIGHT } from './physics';
import { downPlayer } from './damage';
import type { JungleEvent, JungleWorld } from './world';

// 과일 줍기, 깃발, 구덩이, 결승 (worklet)

const CONFETTI_COLORS = ['#ffd23f', '#ff6b6b', '#4dd599', '#5cc8ff', '#ffffff'];

export function collectFruits(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const centerY = player.y - PLAYER_HEIGHT / 2;
  for (let i = 0; i < world.fruits.length; i++) {
    const fruit = world.fruits[i];
    if (fruit.taken) continue;
    if (Math.abs(fruit.x - player.x) > FRUIT_RADIUS + 12) continue;
    if (Math.abs(fruit.y - centerY) > FRUIT_RADIUS + 15) continue;
    fruit.taken = true;
    world.fruitsTaken += 1;
    world.score += FRUIT_POINTS;
    events.push({ type: 'fruit', score: world.score });
  }
}

export function checkProgress(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  for (let i = 0; i < world.level.checkpoints.length; i++) {
    const flag = world.level.checkpoints[i];
    if (player.x >= flag && world.checkpointX < flag) {
      world.checkpointX = flag;
      events.push({ type: 'checkpoint' });
    }
  }
  if (player.y > FALL_LIMIT) {
    downPlayer(world, 'pit', events);
    return;
  }
  if (player.x >= world.level.finish) {
    world.phase = 'cleared';
    world.clearTime = 0;
    player.rollTime = 0;
    const before = world.particles.length;
    spawnConfetti(world.particles, JUNGLE_WORLD_SIZE.width, CONFETTI_COLORS);
    // 색종이는 화면 기준으로 뿌리므로 지금 화면 자리로 옮긴다
    for (let i = before; i < world.particles.length; i++) world.particles[i].x += world.cameraX;
    events.push({ type: 'clear', score: world.score, fruits: world.fruitsTaken, hits: world.hits });
  }
}
