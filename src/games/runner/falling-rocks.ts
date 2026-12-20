import { boxesOverlap, type Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { knockDown } from './damage';
import { groundTopAt } from './ground';
import { bumpObstacle } from './obstacles';
import { PLAYER_SIZE, SMASH_POINTS } from './physics';
import { getPlayerBox } from './player';
import { addScorePopup } from './score-popups';
import type { RunnerEvent, RunnerWorld } from './world';

// 떨어지는 돌 (worklet, 2026-12-20 18-5d): 사람이 다가오면 땅에 그림자가 생기고(경고), 잠시 뒤 화면 위에서 돌이 떨어진다.
// 땅에 닿으면 부서진다. 맞으면 장애물과 같다(에너지가 확 닳고 휘청, obstacles.ts의 bumpObstacle).
// 번개 운동화면 부수고, 자전거면 자전거만 날아간다. 배치는 falling-rock-plan.ts, 그리기는 draw-falling-rocks.ts

export type FallingRockState = 'waiting' | 'warning' | 'falling' | 'gone';

export type FallingRock = {
  // 코스 위 가운데 위치, 돌 위쪽 끝 높이(화면), 세로 속도, 상태, 경고가 시작된 뒤 지난 시간
  x: number;
  y: number;
  vy: number;
  state: FallingRockState;
  timer: number;
};

// 돌 크기, 사람 몸 가운데가 이만큼 앞까지 오면 경고 시작, 경고 시간, 떨어지는 힘
export const ROCK_SIZE = 26;
export const ROCK_TRIGGER_AHEAD = 220;
export const ROCK_WARNING_SECONDS = 0.5;
const ROCK_GRAVITY = 1600;
const ROCK_COLORS = ['#8e8e93', '#636366', '#c7c7cc'] as const;
const SMASH_COLORS = ['#ffe14d', '#ffffff', '#8e8e93'] as const;

function rockBox(rock: FallingRock): Box {
  'worklet';
  return { x: rock.x - ROCK_SIZE / 2, y: rock.y, width: ROCK_SIZE, height: ROCK_SIZE };
}

function shatter(world: RunnerWorld, rock: FallingRock, colors: readonly string[]): void {
  'worklet';
  rock.state = 'gone';
  spawnBurst(world.particles, {
    x: rock.x - world.scroll, y: rock.y + ROCK_SIZE / 2, count: 12, colors, speed: 200, upward: true, size: 5, life: 0.45, gravity: true,
  });
}

// 경고·떨어지기·땅에 닿아 부서지기와 사람에게 맞기
export function updateFallingRocks(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const center = world.distance + PLAYER_SIZE.width / 2;
  for (const rock of world.fallingRocks) {
    if (rock.state === 'gone') continue;
    if (rock.state === 'waiting') {
      if (center >= rock.x - ROCK_TRIGGER_AHEAD) {
        rock.state = 'warning';
        rock.timer = 0;
      }
      continue;
    }
    if (rock.state === 'warning') {
      rock.timer += dt;
      if (rock.timer >= ROCK_WARNING_SECONDS) {
        rock.state = 'falling';
        rock.y = world.camera - ROCK_SIZE - 10;
        rock.vy = 0;
      }
      continue;
    }
    rock.vy += ROCK_GRAVITY * dt;
    rock.y += rock.vy * dt;
    const ground = groundTopAt(world.ground, rock.x);
    if (ground !== null && rock.y + ROCK_SIZE >= ground) {
      rock.y = ground - ROCK_SIZE;
      world.shake = Math.max(world.shake, 0.1);
      shatter(world, rock, ROCK_COLORS);
      continue;
    }
    if (ground === null && rock.y > world.camera + 800) {
      rock.state = 'gone';
      continue;
    }
    if (world.phase !== 'running') continue;
    const body = getPlayerBox(world);
    const bodyCourse: Box = { x: world.distance + 3, y: body.y + 3, width: body.width - 6, height: body.height - 6 };
    if (!boxesOverlap(bodyCourse, rockBox(rock))) continue;
    if (world.shoes > 0) {
      world.score += SMASH_POINTS;
      addScorePopup(world, rock.x, rock.y - 14, SMASH_POINTS);
      shatter(world, rock, SMASH_COLORS);
      events.push({ type: 'smash', score: world.score });
      continue;
    }
    if (world.invincible > 0) continue;
    const x = rock.x - world.scroll;
    shatter(world, rock, ROCK_COLORS);
    if (world.bike) knockDown(world, events, 'hit', x, rock.y, ROCK_COLORS);
    else bumpObstacle(world, events, x, rock.y + ROCK_SIZE / 2);
  }
}
