import { clamp } from '../action/collision';
import type { TouchInput } from '../action/touch-input';
import {
  DRAG_RATIO,
  FIRE_INTERVALS,
  MUZZLE_SECONDS,
  PLAYER_BULLET_OFFSET_X,
  PLAYER_BULLET_SPEED,
  PLAYER_MARGIN,
  PLAYER_SIZE,
  SHOOT_SOUND_EVERY,
  SIDE_BULLET_OFFSET_X,
  SIDE_BULLET_SPREAD,
  SKY_WORLD_SIZE,
} from './physics';
import type { SkyShooterEvent, SkyShooterWorld } from './world';

// 내 비행기: 드래그 이동과 자동 발사 (worklet)

// 손가락이 움직인 만큼 따라 움직인다 (손가락이 비행기를 가리지 않도록 위치가 아니라 이동량을 쓴다)
export function movePlayer(world: SkyShooterWorld, touch: TouchInput): void {
  'worklet';
  const { player } = world;
  const { width, height } = SKY_WORLD_SIZE;
  player.x = clamp(player.x + touch.dragX * DRAG_RATIO, PLAYER_MARGIN.x, width - PLAYER_MARGIN.x);
  player.y = clamp(player.y + touch.dragY * DRAG_RATIO, PLAYER_MARGIN.top, height - PLAYER_MARGIN.bottom);
}

// 공격 단계에 맞는 총알 한 번: 1단계 한 줄, 2단계 두 줄, 3단계 세 줄(양옆은 살짝 벌어짐)
function fireVolley(world: SkyShooterWorld): void {
  'worklet';
  const { x, y } = world.player;
  const top = y - PLAYER_SIZE.height / 2;
  const vy = -PLAYER_BULLET_SPEED;
  const bullets = world.playerBullets;
  if (world.power <= 1) {
    bullets.push({ x, y: top, vx: 0, vy });
  } else if (world.power === 2) {
    bullets.push(
      { x: x - PLAYER_BULLET_OFFSET_X, y: top, vx: 0, vy },
      { x: x + PLAYER_BULLET_OFFSET_X, y: top, vx: 0, vy }
    );
  } else {
    bullets.push(
      { x, y: top - 4, vx: 0, vy },
      { x: x - SIDE_BULLET_OFFSET_X, y: top, vx: -SIDE_BULLET_SPREAD, vy },
      { x: x + SIDE_BULLET_OFFSET_X, y: top, vx: SIDE_BULLET_SPREAD, vy }
    );
  }
}

// 정해진 간격마다 공격 단계에 맞게 쏜다
export function autoFire(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  world.fireTimer -= dt;
  if (world.fireTimer > 0) return;
  world.fireTimer += FIRE_INTERVALS[world.power] ?? FIRE_INTERVALS[1];
  fireVolley(world);
  world.shotCount += 1;
  world.muzzle = MUZZLE_SECONDS;
  if (world.shotCount % SHOOT_SOUND_EVERY === 1) events.push({ type: 'shoot' });
}
