import type { Course } from './course';
import { clearSpot } from './enemy-plan';
import type { FallingRock } from './falling-rocks';
import type { RunnerStage } from './stages';

// 떨어지는 돌 배치 (코스를 만들 때 한 번, 18-5d): 4스테이지부터, 두 스테이지마다 하나씩 늘어난다.
// 코스를 고르게 나눈 자리 근처의 평평한 땅(장애물·물·상자·깃발에서 떨어진 곳)에 둔다
const FROM_STAGE = 4;

export function placeFallingRocks(course: Course, stage: RunnerStage, stageNumber: number): FallingRock[] {
  if (stageNumber < FROM_STAGE) return [];
  const count = 1 + Math.floor((stageNumber - FROM_STAGE) / 2);
  const start = stage.config.speed * 4;
  const slot = (course.length - 500 - start) / count;
  const rocks: FallingRock[] = [];
  for (let i = 0; i < count; i++) {
    for (let x = start + slot * (i + 0.5); x < start + slot * (i + 1); x += 10) {
      if (clearSpot(course, x - 15, 30, false)) {
        rocks.push({ x, y: 0, vy: 0, state: 'waiting', timer: 0 });
        break;
      }
    }
  }
  return rocks;
}
