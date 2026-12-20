import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { ENERGY_SECONDS, RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 가로 화면(2026-12-21): 위 막대(나가기·하트·점수)가 게임판 위에 겹치므로 그 아래에 그린다
export const HUD_TOP = 37;

// 효과 그리기: 위쪽 진행 막대와 그 아래 에너지 막대 (조각은 action/particles.ts의 drawParticles)

const PROGRESS = {
  x: 16,
  y: HUD_TOP + 4,
  height: 8,
  track: 'rgba(27, 35, 51, 0.25)',
  fill: '#30a46c',
  marker: '#3c87f7',
};

// 결승선까지 얼마나 왔는지
export function drawProgress(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const width = RUNNER_WORLD_SIZE.width - PROGRESS.x * 2;
  const ratio = Math.max(0, Math.min(1, world.distance / world.courseLength));
  fillBox(ctx, { x: PROGRESS.x, y: PROGRESS.y, width, height: PROGRESS.height }, PROGRESS.track, PROGRESS.height / 2);
  if (ratio > 0) {
    fillBox(ctx, { x: PROGRESS.x, y: PROGRESS.y, width: width * ratio, height: PROGRESS.height }, PROGRESS.fill, PROGRESS.height / 2);
  }
  fillCircle(ctx, { x: PROGRESS.x + width * ratio, y: PROGRESS.y + PROGRESS.height / 2, radius: 7 }, PROGRESS.marker);
}

// 에너지 막대 (2026-12-19): 시간이 지나면 닳고 간식을 먹으면 찬다. 적으면 노랑 → 빨강, 아주 적으면 깜빡인다
const ENERGY = {
  x: 16,
  y: HUD_TOP + 18,
  width: 120,
  height: 10,
  track: 'rgba(27, 35, 51, 0.35)',
  full: '#30a46c',
  low: '#ffb224',
  empty: '#e5484d',
  icon: '#ffd23f',
};

export function drawEnergy(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const ratio = Math.max(0, Math.min(1, world.energy / ENERGY_SECONDS));
  const { x, y, width, height } = ENERGY;
  // 번개 모양 대신 노란 점 하나 (에너지 표시)
  fillCircle(ctx, { x: x + 5, y: y + height / 2, radius: 5 }, ENERGY.icon);
  const barX = x + 14;
  fillBox(ctx, { x: barX, y, width, height }, ENERGY.track, height / 2);
  if (ratio <= 0) return;
  if (ratio < 0.2 && Math.floor(world.time * 6) % 2 === 0) return;
  // 장애물에 부딪혀 깎인 직후 0.6초는 빨갛게 번쩍인다
  const hitFlash = world.time - world.energyHitTime < 0.6 && Math.floor(world.time * 12) % 2 === 0;
  const color = hitFlash || ratio < 0.2 ? ENERGY.empty : ratio < 0.45 ? ENERGY.low : ENERGY.full;
  fillBox(ctx, { x: barX, y, width: width * ratio, height }, color, height / 2);
}
