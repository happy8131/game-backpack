import { JET_SPEED, OTTER_HEIGHT } from './physics';
import type { BubbleEvent, BubbleWorld } from './world';

// 물대포 발사 (worklet): 쏘기 버튼이 방울 대신 물대포를 쏠 때 해달 앞에 물줄기를 하나 만든다.
// water-cannon.ts에서 따로 뺐다: bubbles → water-cannon → boss-combat → bubbles로 서로 돌아가며 불러와
// 웹에서 'damageBoss를 초기화 전에 씀' 오류로 앱이 열리지 않았음 (2026-12-18)
export type Jet = { x: number; y: number; vx: number };

export function fireJet(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  world.jets.push({ x: otter.x + otter.facing * 12, y: otter.y - OTTER_HEIGHT / 2 - 2, vx: otter.facing * JET_SPEED });
  world.cannonShots -= 1;
  events.push({ type: 'jet', shots: world.cannonShots });
}
