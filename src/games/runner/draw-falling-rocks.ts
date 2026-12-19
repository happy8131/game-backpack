import { fillBox, fillPolygon, type DrawContext } from '../action/drawing';
import { ROCK_SIZE, ROCK_WARNING_SECONDS } from './falling-rocks';
import { groundTopAt } from './ground';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 떨어지는 돌 그리기 (worklet, 18-5d): 경고 중에는 땅 위 그림자가 점점 커지며 깜빡이고,
// 떨어지는 동안은 그림자 위로 회색 돌. 그림은 18-5g, 지금은 코드 도형

function shadow(ctx: DrawContext, x: number, ground: number, ratio: number, alpha: number): void {
  'worklet';
  const width = ROCK_SIZE * (0.5 + ratio * 0.7);
  fillBox(ctx, { x: x - width / 2, y: ground - 3, width, height: 6 }, `rgba(0,0,0,${alpha})`, 3);
}

function rockShape(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  const s = ROCK_SIZE;
  fillPolygon(ctx, [[x - s / 2, y + s * 0.6], [x - s * 0.3, y + s * 0.1], [x + s * 0.1, y], [x + s / 2, y + s * 0.35], [x + s * 0.4, y + s], [x - s * 0.35, y + s]], '#7c7c80');
  fillPolygon(ctx, [[x - s * 0.25, y + s * 0.2], [x + s * 0.08, y + s * 0.1], [x + s * 0.2, y + s * 0.35], [x - s * 0.1, y + s * 0.4]], '#a9a9ae');
  fillBox(ctx, { x: x - 2, y: y + s * 0.55, width: s * 0.3, height: 2 }, '#55555a', 1);
}

export function drawFallingRocks(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const rock of world.fallingRocks) {
    if (rock.state === 'waiting' || rock.state === 'gone') continue;
    const x = rock.x - world.scroll;
    if (x < -40 || x > RUNNER_WORLD_SIZE.width + 40) continue;
    const ground = groundTopAt(world.ground, rock.x);
    if (rock.state === 'warning') {
      if (ground !== null) {
        const blink = Math.floor(world.time * 12) % 2 === 0 ? 0.45 : 0.25;
        shadow(ctx, x, ground, rock.timer / ROCK_WARNING_SECONDS, blink);
      }
      continue;
    }
    if (ground !== null) shadow(ctx, x, ground, 1, 0.45);
    rockShape(ctx, x, rock.y);
  }
}
