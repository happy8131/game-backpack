import type { TouchInput } from '../action/touch-input';
import { isIcyAt, isRoughAt, medianHalfAt, roadCenterAt, roadWidthAt } from './course';
import {
  ACCELERATION,
  BOOST_ACCELERATION,
  BOOST_SPEED,
  CAR_MARGIN,
  CAR_WIDTH,
  DRAG_RATIO,
  FINISH_BRAKE,
  ICE_GRIP,
  LEAN_SMOOTHING,
  MAX_SPEED,
  OFFROAD_BOOST_SPEED,
  OFFROAD_BRAKE,
  OFFROAD_MAX_SPEED,
  RACER_WORLD_SIZE,
  ROUGH_SPEED,
  SLIP_SECONDS,
  SLIP_SPEED,
} from './physics';
import type { Car, RaceEvent, RaceWorld } from './world';

// 지금 낼 수 있는 최고 속도: 부스터 중이면 더 빠르고, 길 밖이면 낮다. scale은 AI 실력·경주 붙이기 배율
function topSpeed(boosting: boolean, offRoad: boolean, scale: number): number {
  'worklet';
  if (offRoad) return boosting ? OFFROAD_BOOST_SPEED : OFFROAD_MAX_SPEED;
  return (boosting ? BOOST_SPEED : MAX_SPEED) * scale;
}

// 차 한 대 움직이기 (worklet, 내 차·AI 공통): 자동 가속(부스터 중에는 더 빨리), 옆으로 dx만큼,
// 기름에 미끄러짐, 길 밖이면 느려짐. 결승선을 넘은 차는 옆으로 안 움직이고 선다
export function driveCar(world: RaceWorld, car: Car, dt: number, dx: number, speedScale: number): void {
  'worklet';
  const running = world.phase !== 'countdown' && car.finishTime < 0;
  if (car.finishTime >= 0) {
    car.speed = Math.max(0, car.speed - FINISH_BRAKE * dt);
  } else if (running) {
    const boosting = car.boost > 0;
    // 갈림길의 편한 길은 울퉁불퉁해서 최고 속도가 낮다
    const top = topSpeed(boosting, car.offRoad, speedScale) * (car.rough && !car.offRoad ? ROUGH_SPEED : 1);
    if (car.speed > top) car.speed = Math.max(top, car.speed - OFFROAD_BRAKE * dt);
    else car.speed = Math.min(top, car.speed + (boosting ? BOOST_ACCELERATION : ACCELERATION) * dt);
  }
  car.boost = Math.max(0, car.boost - dt);
  car.hit = Math.max(0, car.hit - dt);
  const minX = CAR_WIDTH / 2 + CAR_MARGIN;
  const maxX = RACER_WORLD_SIZE.width - CAR_WIDTH / 2 - CAR_MARGIN;
  const before = car.x;
  let move = running ? dx : 0;
  // 빙판: 끄는 대로 바로 안 가고 옆 빠르기가 천천히 따라간다 (손을 떼도 조금 더 미끄러짐)
  if (isIcyAt(world.road, car.d) && dt > 0) {
    car.slide += (move / dt - car.slide) * Math.min(1, dt * ICE_GRIP);
    move = car.slide * dt;
  }
  // 기름: 미끄러지는 동안 한쪽으로 밀리고, 점점 약해진다
  if (car.slip > 0) {
    move += car.slipDir * SLIP_SPEED * (car.slip / SLIP_SECONDS) * dt;
    car.slip = Math.max(0, car.slip - dt);
  }
  car.x = Math.min(maxX, Math.max(minX, car.x + move));
  // 그림용 옆 빠르기: 실제로 움직인 양을 부드럽게 따라간다
  const moved = dt > 0 ? (car.x - before) / dt : 0;
  car.vx += (moved - car.vx) * Math.min(1, dt * LEAN_SMOOTHING);
  if (!isIcyAt(world.road, car.d)) car.slide = moved;
  car.d += car.speed * dt;
  // 길 밖: 도로 바깥이거나 갈림길 가운데 섬 위
  const fromCenter = Math.abs(car.x - roadCenterAt(world.road, car.d));
  car.offRoad = fromCenter > roadWidthAt(world.road, car.d) / 2 || fromCenter < medianHalfAt(world.road, car.d);
  car.rough = isRoughAt(world.road, car.d, car.x);
}

// 내 차 (worklet): 화면을 끈 만큼 옆으로 (출발 뒤에만)
export function moveCar(world: RaceWorld, dt: number, input: TouchInput, events: RaceEvent[]): void {
  'worklet';
  const car = world.car;
  const wasOffRoad = car.offRoad;
  const dx = world.phase === 'racing' ? input.dragX * DRAG_RATIO : 0;
  driveCar(world, car, dt, dx, 1);
  if (car.offRoad && !wasOffRoad && world.phase === 'racing') events.push({ type: 'offRoad' });
}
