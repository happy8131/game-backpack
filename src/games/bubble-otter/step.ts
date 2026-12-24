import { updateParticles } from '../action/particles';
import type { TouchInput } from '../action/touch-input';
import { updateBoss } from './boss';
import { hitBossWithBubbles } from './boss-combat';
import { touchBubbles } from './bubble-touch';
import { shootBubble, updateBubbles } from './bubbles';
import { escapeEnemies, trapEnemies } from './capture';
import { hurtOtterByEnemies } from './damage';
import { moveEnemies } from './enemies';
import { updateFruitRain } from './fruit-rain';
import { moveOtter } from './otter';
import { updateRound } from './round';
import { updateSpikes } from './spikes';
import { updateItems } from './items';
import { updateTreats } from './treats';
import { updateJets } from './water-cannon';
import type { BubbleEvent, BubbleWorld } from './world';

// 아무것도 누르지 않은 입력 (실패·클리어 뒤에는 해달을 움직이지 않는다)
const NO_INPUT: TouchInput = {
  presses: 0,
  dragX: 0,
  dragY: 0,
  holding: false,
  x: 0,
  y: 0,
  left: false,
  right: false,
  jumpPresses: 0,
  shootPresses: 0,
  jumpHeld: false,
  swapPresses: 0,
  stickX: 0,
  stickY: 0,
};

// 버블 해달 한 프레임 진행 (worklet):
// 해달 → 방울·물대포 쏘기, 방울 움직이기 → 적·보스·가시 움직이기 → 보스 맞히기 → 물대포 줄기 → 가두기·빠져나오기
// → 해달과 방울(잡기) → 간식·아이템 → 맞기 → 판 끝 → 조각
export function stepBubbleOtter(world: BubbleWorld, dt: number, touch: TouchInput, events: BubbleEvent[]): void {
  'worklet';
  world.time += dt;
  const scoreBefore = world.score;
  const active = world.phase === 'playing' || world.phase === 'clearing';
  const input = active ? touch : NO_INPUT;
  moveOtter(world, dt, input, events);
  if (active) shootBubble(world, input.shootPresses, dt, events);
  updateBubbles(world, dt, events);
  if (world.phase !== 'failed') {
    moveEnemies(world.map, world.enemies, world.otter, dt, world.enemySpeed);
    updateBoss(world, dt, events);
    updateSpikes(world, dt);
  }
  hitBossWithBubbles(world, events);
  updateJets(world, dt, events);
  trapEnemies(world, events);
  escapeEnemies(world, events);
  if (active) touchBubbles(world, events);
  if (active) updateFruitRain(world, dt);
  if (active) updateTreats(world, dt, events);
  if (active) updateItems(world, dt, events);
  if (active) hurtOtterByEnemies(world, dt, events);
  updateRound(world, events);
  world.particles = updateParticles(world.particles, dt);
  if (world.score !== scoreBefore) events.push({ type: 'score', score: world.score });
}
