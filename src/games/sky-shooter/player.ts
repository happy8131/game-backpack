import { clamp } from '../action/collision';
import type { TouchInput } from '../action/touch-input';
import {
  DRAG_RATIO,
  FIRE_INTERVAL,
  MUZZLE_SECONDS,
  PLAYER_BULLET_OFFSET_X,
  PLAYER_BULLET_SPEED,
  PLAYER_MARGIN,
  PLAYER_SIZE,
  SHOOT_SOUND_EVERY,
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

// 정해진 간격마다 두 줄로 총알을 쏜다
export function autoFire(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  world.fireTimer -= dt;
  if (world.fireTimer > 0) return;
  world.fireTimer += FIRE_INTERVAL;
  const { x, y } = world.player;
  const top = y - PLAYER_SIZE.height / 2;
  world.playerBullets.push(
    { x: x - PLAYER_BULLET_OFFSET_X, y: top, vx: 0, vy: -PLAYER_BULLET_SPEED },
    { x: x + PLAYER_BULLET_OFFSET_X, y: top, vx: 0, vy: -PLAYER_BULLET_SPEED }
  );
  world.shotCount += 1;
  world.muzzle = MUZZLE_SECONDS;
  if (world.shotCount % SHOOT_SOUND_EVERY === 1) events.push({ type: 'shoot' });
}
