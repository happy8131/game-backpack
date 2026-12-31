import { spawnBurst } from '../action/particles';
import { boxesOverlap } from '../action/collision';
import { dropHeldCoconut } from './coconut-break';
import { FALL_LIMIT, GRAVITY, MAX_FALL_SPEED, STOMP_TOLERANCE } from './physics';
import {
  ANIMAL_FLEE_SECONDS,
  ANIMAL_FLEE_SPEED,
  ANIMAL_HEIGHT,
  ANIMAL_WIDTH,
  RIDE_LOST_INVINCIBLE,
} from './ride-specs';
import { blockHorizontal, landingTop, stickToSlope, supportAt } from './terrain';
import { playerBox, pushTeam, type JungleAnimal, type JungleEvent, type JungleWorld } from './world';

// 탈 것 동물 (worklet, 19-3b): 올라타기, 맞으면 친구만 달아남, 서 있는 친구를 다시 밟아 타기, 대포 앞에서 떠나기

const LEAVE_SECONDS = 1.2;

function animalBox(animal: JungleAnimal): { x: number; y: number; width: number; height: number } {
  'worklet';
  return { x: animal.x - ANIMAL_WIDTH / 2, y: animal.y - ANIMAL_HEIGHT, width: ANIMAL_WIDTH, height: ANIMAL_HEIGHT };
}

// 친구 몸 움직임: 중력, 땅·발판에 서기, 벽에 막히기, 구덩이에 빠지면 없어짐
function moveAnimal(world: JungleWorld, animal: JungleAnimal, dt: number): void {
  'worklet';
  const half = ANIMAL_WIDTH / 2;
  const nextX = animal.x + animal.vx * dt;
  const blocked = blockHorizontal(world.level.ground, nextX - half, nextX + half, animal.y, animal.vx);
  if (blocked !== null) {
    animal.x = animal.vx > 0 ? blocked - half : blocked + half;
    animal.vx = 0;
  } else {
    animal.x = nextX;
  }
  if (animal.onGround) animal.y = stickToSlope(world.level.ground, animal.x, animal.y);
  if (animal.onGround && !supportAt(world.level.ground, world.level.platforms, animal.x - half, animal.x + half, animal.y)) {
    animal.onGround = false;
  }
  if (!animal.onGround) {
    animal.vy = Math.min(MAX_FALL_SPEED, animal.vy + GRAVITY * dt);
    const prevBottom = animal.y;
    animal.y += animal.vy * dt;
    if (animal.vy >= 0) {
      const top = landingTop(world.level.ground, world.level.platforms, animal.x - half, animal.x + half, prevBottom, animal.y);
      if (top !== null) {
        animal.y = top;
        animal.vy = 0;
        animal.onGround = true;
      }
    }
  }
  if (animal.y > FALL_LIMIT) animal.state = 'gone';
  if (animal.onGround) animal.walkCycle += Math.abs(animal.vx) * dt;
}

// 올라탄다 (상자를 밟아 깼을 때, 서 있는 친구를 밟았을 때). 들고 있던 코코넛은 놓친다
export function mountAnimal(world: JungleWorld, index: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const animal = world.animals[index];
  dropHeldCoconut(world, events);
  world.ride = index;
  animal.state = 'ridden';
  player.rollTime = 0;
  player.chargeTime = 0;
  // 살짝 튀어 올라 등에 앉는다
  player.vy = -220;
  player.onGround = false;
  player.rising = false;
  player.airTime = 1;
  spawnBurst(world.particles, {
    x: animal.x,
    y: animal.y - 12,
    count: 8,
    colors: ['#ffd23f', '#ffffff'],
    speed: 140,
    upward: true,
    size: 3,
    life: 0.35,
    gravity: false,
  });
  events.push({ type: 'mount' });
  pushTeam(world, events);
}

// 탄 채로 맞음: 친구만 앞으로 달아나고, 주인공은 위로 튀며 잠깐 무적
export function loseRide(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  if (world.ride < 0) return;
  const player = world.player;
  const animal = world.animals[world.ride];
  world.ride = -1;
  animal.state = 'fleeing';
  animal.x = player.x;
  animal.y = player.y;
  animal.facing = player.facing;
  animal.vx = player.facing * ANIMAL_FLEE_SPEED;
  animal.vy = -300;
  animal.onGround = false;
  animal.fleeTime = ANIMAL_FLEE_SECONDS;
  player.chargeTime = 0;
  player.vy = -380;
  player.onGround = false;
  player.rising = false;
  player.airTime = 1;
  world.invincible = RIDE_LOST_INVINCIBLE;
  world.shake = 0.2;
  events.push({ type: 'rideLost' });
  pushTeam(world, events);
}

// 탄 채로 대포에 들어갈 때: 친구는 내려서 뒤로 떠난다 (주인공만 대포에)
export function leaveRide(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  if (world.ride < 0) return;
  const player = world.player;
  const animal = world.animals[world.ride];
  world.ride = -1;
  animal.state = 'leaving';
  animal.x = player.x;
  animal.y = player.y;
  animal.facing = -1;
  animal.vx = -ANIMAL_FLEE_SPEED;
  animal.fleeTime = LEAVE_SECONDS;
  pushTeam(world, events);
}

export function updateAnimals(world: JungleWorld, dt: number): void {
  'worklet';
  const player = world.player;
  for (let i = 0; i < world.animals.length; i++) {
    const animal = world.animals[i];
    if (animal.state === 'ridden') {
      animal.x = player.x;
      animal.y = player.y;
      animal.facing = player.facing;
      animal.walkCycle = player.walkCycle;
    } else if (animal.state === 'fleeing') {
      animal.fleeTime -= dt;
      moveAnimal(world, animal, dt);
      if (animal.fleeTime <= 0 && animal.onGround && animal.state === 'fleeing') {
        animal.state = 'standing';
        animal.vx = 0;
      }
    } else if (animal.state === 'standing') {
      moveAnimal(world, animal, dt);
    } else if (animal.state === 'leaving') {
      animal.fleeTime -= dt;
      animal.x += animal.vx * dt;
      animal.walkCycle += Math.abs(animal.vx) * dt;
      if (animal.fleeTime <= 0) animal.state = 'gone';
    }
  }
}

// 서 있는 친구를 위에서 밟으면 다시 올라탄다
export function mountStanding(world: JungleWorld, prevBottom: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (world.ride >= 0 || player.mode !== 'normal' || player.vy <= 0) return;
  const body = playerBox(world);
  for (let i = 0; i < world.animals.length; i++) {
    const animal = world.animals[i];
    if (animal.state !== 'standing') continue;
    const box = animalBox(animal);
    if (!boxesOverlap(body, box)) continue;
    if (prevBottom > box.y + STOMP_TOLERANCE) continue;
    mountAnimal(world, i, events);
    return;
  }
}
