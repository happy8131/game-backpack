import { Skia } from '@shopify/react-native-skia';

import type { DrawContext } from '../action/drawing';
import type { JungleWorld } from './world';

// 어두운 비밀의 방 (worklet, 2027-01-01): 그리는 동안 색을 어둡고 보랏빛으로 거른다. 밝기 1은 원래대로.
// 뒤쪽 커튼만 은은하게 밝고, 땅과 바위는 많이 어둡다

export const SHADE = { far: 0.8, near: 0.4, soil: 0.55, cliff: 0.5, strip: 0.6, pitFar: 0.42, pitNear: 0.5, holeIn: 0.5, holeOut: 0.85, things: 0.72 } as const;
// 색을 회색빛 보라로 조금 모으는 정도
const TINT = 0.12;

export function inDarkRoom(world: JungleWorld): boolean {
  'worklet';
  return world.bonusRoom >= 0 && world.level.bonusRooms[world.bonusRoom].dark === true;
}

// 기본값 자리(tint = TINT)에 바깥 상수를 쓰면 아이폰에서 앱이 꺼진다: 꼭 함수 안에서 꺼내 쓴다
export function setShade(ctx: DrawContext, k: number, customTint?: number): void {
  'worklet';
  const tint = customTint ?? TINT;
  const own = 1 - tint;
  const r = 0.3 * tint;
  const g = 0.55 * tint;
  const b = 0.15 * tint;
  ctx.paint.setColorFilter(
    Skia.ColorFilter.MakeMatrix([
      (own + r) * k, g * k, b * k, 0, 0,
      r * 0.8 * k, (own + g * 0.8) * k, b * 0.8 * k, 0, 0,
      r * 1.25 * k, g * 1.25 * k, (own + b * 1.25) * k, 0, 0,
      0, 0, 0, 1, 0,
    ])
  );
}

export function clearShade(ctx: DrawContext): void {
  'worklet';
  ctx.paint.setColorFilter(null);
}
