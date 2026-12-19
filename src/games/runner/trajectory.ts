import { GRAVITY, JUMP_SPEED, SPRING_SPEED } from './physics';

// 예전 2단 점프 세기 (2026-12-19에 2단 점프를 뺐다. 'double' 길은 이제 코스에 쓰이지 않음)
const DOUBLE_JUMP_SPEED = 700;

// 뛴 길 계산 (코스를 짤 때 JS 스레드에서): 한 번 점프 / 꼭대기에서 2단 점프 / 스프링.
// 동전 배치와 구름 구간 배치에 쓴다 (실제 움직임은 player.ts와 같은 물리)

export type FlightKind = 'single' | 'double' | 'spring';
export type FlightPoint = { t: number; feet: number };

const STEP = 1 / 120;

// 2단 점프를 누르는 때 = 첫 점프 꼭대기 (뛴 뒤 초)
export const DOUBLE_PRESS_SECONDS = JUMP_SPEED / GRAVITY;

// 동전을 놓기 시작하는 때. 2단 점프 길은 첫 점프 꼭대기에서 잠깐 평평해졌다 다시 올라 꺾여 보이므로,
// 두 번째 점프부터(그 자체로 매끈한 포물선) 놓는다
export function coinStartSeconds(kind: FlightKind, step: number): number {
  return kind === 'double' ? DOUBLE_PRESS_SECONDS + step / 2 : step;
}

// fromTop(발 높이, 화면 좌표)에서 뛰었을 때 발 높이 변화. 땅보다 한참 아래로 내려가면 멈춘다
export function flight(kind: FlightKind, fromTop: number): FlightPoint[] {
  const path: FlightPoint[] = [];
  let feet = fromTop;
  let vy = -(kind === 'spring' ? SPRING_SPEED : JUMP_SPEED);
  let doubled = kind !== 'double';
  let t = 0;
  while (t < 3 && feet < fromTop + 320) {
    t += STEP;
    vy += GRAVITY * STEP;
    feet += vy * STEP;
    if (!doubled && vy >= 0) {
      vy = -DOUBLE_JUMP_SPEED;
      doubled = true;
    }
    path.push({ t, feet });
  }
  return path;
}

// 내려오면서 발이 targetTop에 닿는 시간 (못 닿으면 -1).
// 2단 점프는 첫 점프 꼭대기에서 잠깐 내려오는 순간이 있으므로, 위에서 내려와 닿는 마지막 순간을 쓴다
export function landingTime(path: FlightPoint[], targetTop: number): number {
  let found = -1;
  for (let i = 1; i < path.length; i++) {
    const descending = path[i].feet > path[i - 1].feet;
    if (descending && path[i - 1].feet < targetTop && path[i].feet >= targetTop) found = path[i].t;
  }
  return found;
}

// t초 뒤 발 높이
export function feetAt(path: FlightPoint[], t: number): number {
  for (const point of path) if (point.t >= t) return point.feet;
  return path[path.length - 1].feet;
}
