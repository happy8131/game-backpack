import { boxesOverlap, type Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { carryRadius } from './carry-specs';
import { BOX_SIZE, STOMP_BOUNCE, STOMP_TOLERANCE } from './physics';
import { joinFirefly } from './firefly';
import { mountAnimal } from './rides';
import { playerBox, type JungleBox, type JungleCoconut, type JungleEvent, type JungleWorld } from './world';

// 동물 상자 (worklet, 19-3b): 위에서 밟아 깨면 그 동물에 올라탄다 (코코넛으로 깨면 친구가 나와 서 있고, 밟아서 타면 된다)
// 🐾 짝 상자는 코코넛처럼 들고 던지는 물건이라 carry.ts·coconut-break.ts에서 다룬다

function boxRect(box: JungleBox): Box {
  'worklet';
  return { x: box.x - BOX_SIZE / 2, y: box.y - BOX_SIZE, width: BOX_SIZE, height: BOX_SIZE };
}

function breakBox(world: JungleWorld, box: JungleBox, canMount: boolean, events: JungleEvent[]): void {
  'worklet';
  box.broken = true;
  spawnBurst(world.particles, {
    x: box.x,
    y: box.y - BOX_SIZE / 2,
    count: 10,
    colors: ['#b5793c', '#8a5526', '#e2b07a'],
    speed: 190,
    upward: true,
    size: 4,
    life: 0.5,
    gravity: true,
  });
  events.push({ type: 'boxBreak' });
  // 반딧불 상자: 깨면 반딧불 친구가 따라온다 (19-3c2)
  if (box.kind === 'firefly') {
    joinFirefly(world, events);
    return;
  }
  for (let i = 0; i < world.animals.length; i++) {
    const animal = world.animals[i];
    if (animal.state !== 'boxed' || animal.homeX !== box.x) continue;
    animal.state = 'standing';
    animal.x = box.x;
    animal.y = box.y;
    animal.vx = 0;
    animal.vy = 0;
    animal.onGround = true;
    if (canMount && world.ride < 0) mountAnimal(world, i, events);
    return;
  }
}

// 주인공이 상자에 닿았을 때
export function stepBoxes(world: JungleWorld, prevBottom: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.mode === 'cannon') return;
  const body = playerBox(world);
  for (let i = 0; i < world.boxes.length; i++) {
    const box = world.boxes[i];
    if (box.broken) continue;
    const rect = boxRect(box);
    if (!boxesOverlap(body, rect)) continue;
    const fromAbove = player.vy > 0 && prevBottom <= rect.y + STOMP_TOLERANCE;
    if (fromAbove) {
      player.vy = -STOMP_BOUNCE;
      player.rising = false;
      player.onGround = false;
      breakBox(world, box, player.mode === 'normal', events);
    }
  }
}

// 던진 코코넛이 상자에 닿으면 깬다 (부딪혔으면 true)
export function hitBoxWithCoconut(world: JungleWorld, coconut: JungleCoconut, events: JungleEvent[]): boolean {
  'worklet';
  const r = carryRadius(coconut.kind);
  for (let i = 0; i < world.boxes.length; i++) {
    const box = world.boxes[i];
    if (box.broken) continue;
    const rect = boxRect(box);
    if (coconut.x + r < rect.x || coconut.x - r > rect.x + rect.width) continue;
    if (coconut.y + r < rect.y || coconut.y - r > rect.y + rect.height) continue;
    breakBox(world, box, false, events);
    return true;
  }
  return false;
}

// 다시 시작할 때 상자와 동물을 처음대로
export function resetBoxes(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.boxes.length; i++) world.boxes[i].broken = false;
  for (let i = 0; i < world.animals.length; i++) {
    const animal = world.animals[i];
    animal.state = 'boxed';
    animal.x = animal.homeX;
    animal.y = animal.homeY;
    animal.vx = 0;
    animal.vy = 0;
    animal.onGround = true;
  }
  world.ride = -1;
}
