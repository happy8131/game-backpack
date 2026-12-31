import { spawnBurst, spawnConfetti } from '../action/particles';
import { BALLOON_RADIUS, FALL_LIMIT, FRUIT_POINTS, FRUIT_RADIUS, FRUITS_PER_LIFE, JUNGLE_WORLD_SIZE } from './physics';
import { addPickup } from './pickups';
import { downPlayer } from './damage';
import { playerBox, type JungleEvent, type JungleWorld } from './world';
import { sankInWater } from './floaters';

// 과일·풍선 줍기(목숨 +), 깃발, 구덩이, 결승 (worklet)

const CONFETTI_COLORS = ['#ffd23f', '#ff6b6b', '#4dd599', '#5cc8ff', '#ffffff'];

const BALLOON_LIVES = { red: 1, green: 2, blue: 3 } as const;

export function gainLives(world: JungleWorld, count: number, x: number, y: number, events: JungleEvent[]): void {
  'worklet';
  world.lives += count;
  spawnBurst(world.particles, {
    x,
    y,
    count: 12,
    colors: ['#ff5a5a', '#ffd23f', '#ffffff'],
    speed: 170,
    upward: true,
    size: 3.5,
    life: 0.5,
    gravity: false,
  });
  events.push({ type: 'lifeUp', lives: world.lives });
}

export function collectFruits(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  // 몸 상자 안쪽에 닿으면 줍는다 (탔으면 몸이 커서 더 넓게)
  const body = playerBox(world);
  const centerX = body.x + body.width / 2;
  const centerY = body.y + body.height / 2;
  for (let i = 0; i < world.fruits.length; i++) {
    const fruit = world.fruits[i];
    if (fruit.taken) continue;
    if (Math.abs(fruit.x - centerX) > FRUIT_RADIUS + body.width / 2) continue;
    if (Math.abs(fruit.y - centerY) > FRUIT_RADIUS + body.height / 2) continue;
    fruit.taken = true;
    addPickup(world, fruit.x, fruit.y);
    world.fruitsTaken += fruit.value;
    world.score += FRUIT_POINTS * fruit.value;
    events.push({ type: 'fruit', score: world.score });
    // 한 판에서 과일 FRUITS_PER_LIFE개마다 목숨 +1
    const earned = Math.floor(world.fruitsTaken / FRUITS_PER_LIFE);
    if (earned > world.fruitLives) {
      gainLives(world, earned - world.fruitLives, fruit.x, fruit.y, events);
      world.fruitLives = earned;
    }
  }
}

// 풍선: 몸에 닿으면 목숨 + (빨강 1, 초록 2, 파랑 3)
export function collectBalloons(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const body = playerBox(world);
  for (let i = 0; i < world.balloons.length; i++) {
    const balloon = world.balloons[i];
    if (balloon.taken) continue;
    const y = balloon.y + Math.sin(world.time * 2 + i) * 4;
    if (balloon.x + BALLOON_RADIUS < body.x || balloon.x - BALLOON_RADIUS > body.x + body.width) continue;
    if (y + BALLOON_RADIUS < body.y || y - BALLOON_RADIUS > body.y + body.height) continue;
    balloon.taken = true;
    addPickup(world, balloon.x, y);
    gainLives(world, BALLOON_LIVES[balloon.kind], balloon.x, y, events);
  }
}

export function checkProgress(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  // 보너스 방 안에서는 깃발·결승을 보지 않는다 (방은 결승 뒤에 있다)
  if (world.bonusRoom >= 0) {
    if (player.y > FALL_LIMIT) downPlayer(world, 'pit', events);
    return;
  }
  for (let i = 0; i < world.level.checkpoints.length; i++) {
    const flag = world.level.checkpoints[i];
    if (player.x >= flag && world.checkpointX < flag) {
      world.checkpointX = flag;
      events.push({ type: 'checkpoint' });
    }
  }
  // 폭포 월드는 물에 잠기면 바로 빠진 것 (19-3c3)
  if (player.y > FALL_LIMIT || sankInWater(world)) {
    downPlayer(world, 'pit', events);
    return;
  }
  // 보스 스테이지는 보스를 이겨야 결승 (보스 문이 막고 있다)
  if (player.x >= world.level.finish && (world.boss === null || world.boss.state === 'defeated')) {
    world.phase = 'cleared';
    world.clearTime = 0;
    player.rollTime = 0;
    const before = world.particles.length;
    spawnConfetti(world.particles, JUNGLE_WORLD_SIZE.width, CONFETTI_COLORS);
    // 색종이는 화면 기준으로 뿌리므로 지금 화면 자리로 옮긴다
    for (let i = before; i < world.particles.length; i++) {
      world.particles[i].x += world.cameraX;
      world.particles[i].y += world.cameraY;
    }
    events.push({ type: 'clear', score: world.score, fruits: world.fruitsTaken, hits: world.hits });
  }
}
