import type { TouchInput } from '../action/touch-input';
import { updateBoost } from './boost';
import { moveCar } from './car';
import { resolveContacts } from './contacts';
import { updateObstacles } from './obstacles';
import { CLOCK_INTERVAL, COUNTDOWN_SECONDS, SPEED_TO_KMH } from './physics';
import { updateRanking } from './ranking';
import { moveRivals } from './rivals';
import type { Car, RaceEvent, RaceWorld, SpeedState } from './world';

// 출발 전 3, 2, 1: 숫자가 바뀔 때마다 사건을 내고, 다 세면 출발
function updateCountdown(world: RaceWorld, dt: number, events: RaceEvent[]): void {
  'worklet';
  if (world.phase !== 'countdown') return;
  const before = Math.ceil(COUNTDOWN_SECONDS - world.countdown);
  world.countdown += dt;
  const after = Math.ceil(COUNTDOWN_SECONDS - world.countdown);
  if (world.countdown === dt) events.push({ type: 'count', number: COUNTDOWN_SECONDS });
  else if (after !== before && after > 0) events.push({ type: 'count', number: after });
  if (world.countdown >= COUNTDOWN_SECONDS) {
    world.phase = 'racing';
    events.push({ type: 'go' });
  }
}

// 속도계에 보여 줄 상태: 부스터가 먼저, 그다음 느려진 까닭
function speedStateOf(car: Car): SpeedState {
  'worklet';
  if (car.boost > 0) return 'boost';
  if (car.hit > 0) return 'hit';
  if (car.offRoad) return 'offRoad';
  if (car.slip > 0) return 'slip';
  if (car.blocked > 0) return 'blocked';
  if (car.rough) return 'rough';
  return 'normal';
}

// 달리는 동안 기록 시간 (화면 표시는 조금씩만 고친다). AI가 결승한 기록을 위해 내가 결승한 뒤에도 흐른다
function updateClock(world: RaceWorld, dt: number, events: RaceEvent[]): void {
  'worklet';
  if (world.phase === 'countdown') return;
  world.raceTime += dt;
  if (world.phase === 'racing' && world.raceTime - world.clockShownAt >= CLOCK_INTERVAL) {
    world.clockShownAt = world.raceTime;
    const car = world.car;
    events.push({ type: 'clock', time: world.raceTime, speed: Math.round(car.speed * SPEED_TO_KMH), speedState: speedStateOf(car) });
  }
  world.car.blocked = Math.max(0, world.car.blocked - dt);
}

// 로드 레이서 한 프레임 진행 (worklet):
// 출발 세기 → 시간 → 부스터(발판·캔·버튼) → 내 차 → AI 차 → 장애물 → 차끼리 부딪힘 → 순위·결승
export function stepRoadRacer(world: RaceWorld, dt: number, input: TouchInput, events: RaceEvent[]): void {
  'worklet';
  world.time += dt;
  updateCountdown(world, dt, events);
  updateClock(world, dt, events);
  updateBoost(world, input, events);
  moveCar(world, dt, input, events);
  moveRivals(world, dt);
  updateObstacles(world, dt, events);
  resolveContacts(world, dt, events);
  updateRanking(world, events);
}
