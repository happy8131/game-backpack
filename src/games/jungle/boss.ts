import { batBossBox, updateBatBoss } from './boss-bat';
import { moleBossBox, updateMoleBoss } from './boss-mole';
import { queenBossBox, removeMinions, updateQueenBoss } from './boss-queen';
import { turtleBossBox, updateTurtleBoss } from './boss-turtle';
import { createBoss, type JungleEvent, type JungleWorld } from './world';

// 보스 고르기 (worklet): 큰 두더지 대장(정글 5) / 큰 박쥐 왕(동굴 10) / 큰 악어거북(폭포 15) / 말벌 여왕(눈 산 20)

export function bossBox(world: JungleWorld): { x: number; y: number; width: number; height: number } | null {
  'worklet';
  const boss = world.boss;
  if (!boss) return null;
  if (boss.kind === 'bat') return batBossBox(boss);
  if (boss.kind === 'turtle') return turtleBossBox(boss);
  if (boss.kind === 'queen') return queenBossBox(boss);
  return moleBossBox(boss);
}

export function updateBoss(world: JungleWorld, dt: number, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  if (boss.kind === 'bat') updateBatBoss(world, boss, dt, prevBottom, jumpHeld, events);
  else if (boss.kind === 'turtle') updateTurtleBoss(world, boss, dt, prevBottom, jumpHeld, events);
  else if (boss.kind === 'queen') updateQueenBoss(world, boss, dt, events);
  else updateMoleBoss(world, boss, dt, prevBottom, jumpHeld, events);
}

// 다시 시작할 때 보스를 처음대로 (체력도 다시 가득). 이미 이긴 보스는 그대로
export function resetBoss(world: JungleWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss || boss.state === 'defeated') return;
  world.boss = createBoss(boss.kind, boss.minX, boss.maxX, boss.groundY);
  world.waves = [];
  removeMinions(world);
}
