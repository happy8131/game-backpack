import type { TouchInput } from '../action/touch-input';
import { overlapsCar } from './obstacles';
import { CAN_BOOST_SECONDS, CAN_SIZE, MAX_BOOST_CANS, PAD_BOOST_SECONDS, PAD_SIZE } from './physics';
import type { Car, RaceEvent, RaceWorld } from './world';

// 부스터 (worklet): 화살표 발판 밟기, 부스터 캔 줍기, 캔 한 칸 쓰기 (내 차는 버튼, AI는 rivals.ts가 정함)

// 부스터가 거의 끝났을 때만 새로 쓴다 (켜져 있는 동안 눌러 캔을 낭비하지 않게)
const REBOOST_BELOW = 0.3;

// 차 한 대의 발판과 캔. 사건 종류를 돌려준다 (내 차만 사건으로 낸다)
function touchBoosters(world: RaceWorld, car: Car): { pad: boolean; can: boolean } {
  'worklet';
  let onPad = false;
  for (const pad of world.pads) {
    if (overlapsCar(car, pad.x, pad.d, PAD_SIZE.width, PAD_SIZE.length)) {
      onPad = true;
      break;
    }
  }
  const stepped = onPad && !car.onPad;
  if (onPad) car.boost = Math.max(car.boost, PAD_BOOST_SECONDS);
  car.onPad = onPad;
  // 캔 줍기 (가득 차 있으면 그냥 지나간다, 먼저 지나간 차가 가져간다)
  let picked = false;
  for (const can of world.cans) {
    if (can.taken || car.cans >= MAX_BOOST_CANS) continue;
    if (!overlapsCar(car, can.x, can.d, CAN_SIZE, CAN_SIZE)) continue;
    can.taken = true;
    car.cans += 1;
    picked = true;
  }
  return { pad: stepped, can: picked };
}

// 캔 한 칸으로 부스터를 켠다. 켰으면 true
export function spendBoostCan(car: Car): boolean {
  'worklet';
  if (car.cans <= 0 || car.boost >= REBOOST_BELOW) return false;
  car.cans -= 1;
  car.boost = CAN_BOOST_SECONDS;
  return true;
}

export function updateBoost(world: RaceWorld, input: TouchInput, events: RaceEvent[]): void {
  'worklet';
  if (world.phase === 'countdown') return;
  const car = world.car;
  if (world.phase === 'racing') {
    const touched = touchBoosters(world, car);
    if (touched.pad) events.push({ type: 'pad' });
    if (touched.can) events.push({ type: 'can', count: car.cans });
    if (input.shootPresses > 0 && spendBoostCan(car)) events.push({ type: 'boost', count: car.cans });
  }
  for (const rival of world.rivals) {
    if (rival.finishTime < 0) touchBoosters(world, rival);
  }
}
