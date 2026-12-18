import type { SkImage } from '@shopify/react-native-skia';

import { fillPolygon, type DrawContext } from '../../action/drawing';
import { drawSprite, fitSprite, type SpriteRect } from '../../action/sprites';
import type { BossKind } from '../physics';
import type { Boss } from '../world';

// 보스 그리기 공통 (worklet): 맞았을 때 하얀색, 가운데 핵 색(단계가 오르면 빨갛게 깜빡임), 도는 가시, 보스 그림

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

// 보스 그림을 넣을 상자 (비율은 그림 그대로)와 그림 가운데를 보스 위치에서 위아래로 옮기는 양(dy).
// 판정 크기(BOSS_SIZES)는 그대로 두고 그림은 조금 크게 그린다. 세로로 긴 그림(모함형, 최종 요새)은 위로 올려
// 화면 위로 조금 넘치게 한다 (모함형은 그림 속 포대가 실제 포대 자리에 오도록)
const BOSS_SPRITE_BOX: Record<BossKind, { width: number; height: number; dy: number }> = {
  cannon: { width: 140, height: 120, dy: -12 },
  spinner: { width: 112, height: 112, dy: 0 },
  twin: { width: 140, height: 130, dy: -12 },
  fortress: { width: 190, height: 150, dy: 0 },
  laser: { width: 170, height: 130, dy: 0 },
  carrier: { width: 190, height: 215, dy: -40 },
  splitter: { width: 150, height: 125, dy: 0 },
  citadel: { width: 200, height: 200, dy: -35 },
};
const FLASH_ALPHA = 0.7;
const RAGE_TINT = '#ff3b3b';
const RAGE_ALPHA = 0.28;

// 보스 그림이 차지하는 자리 (가운데 좌표와 크기)
export function bossSpriteRect(boss: Boss, image: SkImage): SpriteRect {
  'worklet';
  const box = BOSS_SPRITE_BOX[boss.kind];
  const { width, height } = fitSprite(image, box.width, box.height);
  return { x: boss.x, y: boss.y + box.dy, width, height };
}

// 그림 보스: 맞으면 하얗게, 단계가 오르면 빨갛게 깜빡인다 (도형 보스의 핵 색과 같은 빠르기).
// part를 주면 그림의 그 부분만 그 자리에 그린다 (분열형 조각)
export function drawBossSprite(
  ctx: DrawContext,
  boss: Boss,
  image: SkImage,
  flash: boolean,
  options: { rotation?: number; at?: SpriteRect; source?: SpriteRect } = {}
): void {
  'worklet';
  const rect = options.at ?? bossSpriteRect(boss, image);
  const raging = boss.stage > 1 && coreColor(boss) !== CORE;
  drawSprite(ctx, image, rect.x, rect.y, rect.width, rect.height, {
    rotation: options.rotation ?? 0,
    source: options.source,
    tint: flash ? BOSS_FLASH_COLOR : RAGE_TINT,
    tintAlpha: flash ? FLASH_ALPHA : raging ? RAGE_ALPHA : 0,
  });
}
