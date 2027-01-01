import { spawnBurst } from '../action/particles';
import { joinPartner } from './partner-join';
import type { JungleCoconut, JungleEvent, JungleWorld } from './world';

// 던지는 물건(쇠통·나무통)이 깨진다 (worklet): 벽·적에 부딪히거나, 든 채로 맞거나 대포·덩굴·탈 것에 올라탈 때.
// 짝 상자가 깨지면 나무 조각이 튀고 짝이 그 자리에서 나온다
export function breakCoconut(world: JungleWorld, coconut: JungleCoconut, events: JungleEvent[]): void {
  'worklet';
  coconut.state = 'broken';
  if (coconut.kind === 'partner') {
    spawnBurst(world.particles, {
      x: coconut.x,
      y: coconut.y,
      count: 10,
      colors: ['#b5793c', '#8a5526', '#e2b07a'],
      speed: 190,
      upward: true,
      size: 4,
      life: 0.5,
      gravity: true,
    });
    joinPartner(world, coconut.x, coconut.y + 9, events);
    return;
  }
  const iron = coconut.kind === 'iron';
  spawnBurst(world.particles, {
    x: coconut.x,
    y: coconut.y,
    count: 14,
    colors: iron ? ['#7c8c9a', '#aab8c0', '#343e50', '#a4602e'] : ['#a86a34', '#e8bc74', '#54301a', '#ccae6c'],
    speed: 200,
    upward: true,
    size: 3.5,
    life: 0.5,
    gravity: true,
  });
  events.push({ type: 'coconutBreak', iron });
}

// 들고 있던 코코넛을 놓친다 (깨짐)
export function dropHeldCoconut(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.carrying < 0) return;
  const coconut = world.coconuts[player.carrying];
  player.carrying = -1;
  breakCoconut(world, coconut, events);
}
