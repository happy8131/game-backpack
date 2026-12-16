import { fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';

// 보스 그리기 공통 (worklet): 맞았을 때 하얀색, 가운데 핵 색(단계가 오르면 빨갛게 깜빡임), 도는 가시

export const BOSS_FLASH_COLOR = '#ffffff';
const CORE = '#ffd23f';
const CORE_ANGRY = '#ff3b3b';

// 맞아서 번쩍이는 중이면 하얀색
export function flashed(flash: boolean, color: string): string {
  'worklet';
  return flash ? BOSS_FLASH_COLOR : color;
}

export function coreColor(boss: Boss): string {
  'worklet';
  if (boss.stage === 1) return CORE;
  // 단계가 높을수록 더 빨리 깜빡인다
  return Math.floor(boss.age * (4 + boss.stage * 3)) % 2 === 0 ? CORE_ANGRY : CORE;
}

// (x, y) 둘레를 도는 가시 (회전형, 요새 3단계)
export function drawSpikes(
  ctx: DrawContext,
  boss: Boss,
  count: number,
  inner: number,
  outer: number,
  color: string
): void {
  'worklet';
  const { x, y } = boss;
  for (let i = 0; i < count; i++) {
    const angle = boss.age * 1.5 + (i / count) * Math.PI * 2;
    const sideX = Math.cos(angle + Math.PI / 2) * 9;
    const sideY = Math.sin(angle + Math.PI / 2) * 9;
    const baseX = x + Math.cos(angle) * inner;
    const baseY = y + Math.sin(angle) * inner;
    fillPolygon(
      ctx,
      [[baseX + sideX, baseY + sideY], [x + Math.cos(angle) * outer, y + Math.sin(angle) * outer], [baseX - sideX, baseY - sideY]],
      color
    );
  }
}
