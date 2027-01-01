import type { JungleEnemy, JungleWorld } from './world';

// 천산갑 파수꾼 (worklet, 2027-01-02 동굴 7): 무엇으로도 못 잡는다. GO면 순찰하고 닿으면 다친다.
// STOP이면 주저앉아(doze) 몸을 말고(curl) 잔다. 자거나 일어나는 동안은 닿아도 괜찮다.
// enemy.action = 잠든 정도(초): 0이면 깨어서 걷고, GUARD_ASLEEP이면 푹 잔다

export const GUARD_DOZE = 0.35;
export const GUARD_ASLEEP = 0.65;
// 일어날 때 걸리는 시간
const GUARD_WAKE_SECONDS = 0.5;

export function guardHarmless(world: JungleWorld, enemy: JungleEnemy): boolean {
  'worklet';
  return world.stopTime > 0 || enemy.action > 0;
}

// 잠들고 깨기. 걸을 수 있으면 true
export function stepGuardSleep(world: JungleWorld, enemy: JungleEnemy, dt: number): boolean {
  'worklet';
  if (world.stopTime > 0) {
    enemy.action = Math.min(GUARD_ASLEEP, enemy.action + dt);
    return false;
  }
  if (enemy.action > 0) {
    enemy.action = Math.max(0, enemy.action - (dt * GUARD_ASLEEP) / GUARD_WAKE_SECONDS);
    return false;
  }
  return true;
}
