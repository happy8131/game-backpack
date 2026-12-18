import { SPECIAL_MAX } from './physics';
import type { SkyShooterEvent, SkyShooterWorld } from './world';

// 필살기 게이지 채우기 (worklet). 한 번만 모아 둘 수 있어서 가득 차면 더 쌓이지 않는다.
// 다 찬 순간 specialReady 사건을 보내 화면의 필살기 버튼을 켠다

export function isSpecialReady(world: SkyShooterWorld): boolean {
  'worklet';
  return world.special >= SPECIAL_MAX;
}

export function chargeSpecial(world: SkyShooterWorld, amount: number, events: SkyShooterEvent[]): void {
  'worklet';
  if (isSpecialReady(world)) return;
  world.special = Math.min(SPECIAL_MAX, world.special + amount);
  if (isSpecialReady(world)) events.push({ type: 'specialReady' });
}
