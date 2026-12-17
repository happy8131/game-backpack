import { BUBBLE_BOUNCE_SPEED, BUBBLE_RADIUS, OTTER_HEIGHT, OTTER_WIDTH } from './physics';
import type { Bubble } from './bubbles';
import { popChain } from './capture';
import type { BubbleEvent, BubbleWorld } from './world';

// 해달과 방울이 닿았을 때 (worklet)
// - 적이 갇힌 방울은 어떻게 닿든 터지고 적을 잡는다 (붙은 방울도 연쇄로 함께)
// - 빈 방울은 떨어지는 중에 위에서 밟으면 튀어 오르고(방울은 그대로), 그 밖에 닿으면 터진다
// - 아직 날아가는 방울과 막 쏜 방울은 건드리지 않는다 (벽 앞에서 쏘자마자 내 몸에 닿아 터지지 않게)

// 밟았다고 볼 발 높이 범위: 방울 윗부분
const STOMP_DEPTH = BUBBLE_RADIUS * 0.9;
// 쏜 뒤 이 시간 동안은 몸에 닿아도 터지지 않는다
const TOUCH_GRACE_SECONDS = 0.35;

function overlaps(world: BubbleWorld, bubble: Bubble): boolean {
  'worklet';
  const otter = world.otter;
  const nearestX = Math.max(otter.x - OTTER_WIDTH / 2, Math.min(bubble.x, otter.x + OTTER_WIDTH / 2));
  const nearestY = Math.max(otter.y - OTTER_HEIGHT, Math.min(bubble.y, otter.y));
  const dx = bubble.x - nearestX;
  const dy = bubble.y - nearestY;
  return dx * dx + dy * dy < BUBBLE_RADIUS * BUBBLE_RADIUS;
}

function isStomp(world: BubbleWorld, bubble: Bubble): boolean {
  'worklet';
  const otter = world.otter;
  const top = bubble.y - BUBBLE_RADIUS;
  return otter.vy > 0 && otter.y >= top - 2 && otter.y <= top + STOMP_DEPTH && Math.abs(otter.x - bubble.x) < BUBBLE_RADIUS + OTTER_WIDTH / 2 - 2;
}

export function touchBubbles(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  // 한 프레임에 하나만 처리한다 (연쇄가 목록을 바꾸므로)
  for (const bubble of world.bubbles) {
    if (bubble.state !== 'floating' || bubble.age < TOUCH_GRACE_SECONDS) continue;
    const hit = overlaps(world, bubble);
    const stomp = isStomp(world, bubble);
    if (!hit && !stomp) continue;
    if (bubble.captive === null && stomp) {
      otter.y = bubble.y - BUBBLE_RADIUS;
      otter.vy = -BUBBLE_BOUNCE_SPEED;
      otter.grounded = false;
      events.push({ type: 'bounce' });
      return;
    }
    popChain(world, bubble, events);
    return;
  }
}
