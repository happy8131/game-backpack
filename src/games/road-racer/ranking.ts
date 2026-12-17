import type { Car, RaceEvent, RaceWorld } from './world';

// 순위와 결승 (worklet): 결승한 차는 결승 순서대로 앞, 나머지는 달린 거리로 줄 세운다

function isAhead(other: Car, car: Car): boolean {
  'worklet';
  if (other.finishTime >= 0 && car.finishTime >= 0) return other.finishTime < car.finishTime;
  if (other.finishTime >= 0) return true;
  if (car.finishTime >= 0) return false;
  return other.d > car.d;
}

export function updateRanking(world: RaceWorld, events: RaceEvent[]): void {
  'worklet';
  if (world.phase === 'countdown') return;
  // 결승선을 넘은 차에 기록을 남긴다 (AI는 내가 결승한 뒤에도 계속 달린다)
  for (const rival of world.rivals) {
    if (rival.finishTime < 0 && rival.d >= world.road.length) rival.finishTime = world.raceTime;
  }
  const car = world.car;
  if (world.phase === 'racing' && car.d >= world.road.length) car.finishTime = world.raceTime;
  let rank = 1;
  for (const rival of world.rivals) if (isAhead(rival, car)) rank += 1;
  if (world.phase !== 'racing') return;
  if (rank !== world.rank) {
    events.push({ type: 'rank', rank, previous: world.rank });
    world.rank = rank;
  }
  if (car.finishTime >= 0) {
    world.phase = 'finished';
    world.finishRank = rank;
    events.push({ type: 'finish', time: car.finishTime, rank });
  }
}
