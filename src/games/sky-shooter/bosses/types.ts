import type { Box } from '../../action/collision';
import type { BossPart } from '../world';

// 보스 모듈 공통: 종류별 기본 값(좌우 이동, 단계 수), 내 총알이 맞은 곳 표시, 부품(포대·분열 조각) 도우미 (worklet)

export type BossSpec = {
  // 좌우로 흔들리는 폭과 빠르기
  sway: { amplitude: number; speed: number };
  // 단계 수 (체력을 똑같이 나눠 단계가 오른다. 모함형·분열형은 자기 규칙)
  stages: number;
};

// 내 총알이 맞은 곳: 0 이상은 부품 번호, 그 밖에는 아래 값
export const BOSS_BLOCKED = -1;
export const BOSS_BODY = -2;
export const BOSS_MISS = -3;

export function makePart(
  x: number,
  y: number,
  hp: number,
  size: { width: number; height: number },
  bonus: number,
  linked: boolean
): BossPart {
  'worklet';
  return { x, y, hp, flash: 0, width: size.width, height: size.height, bonus, linked };
}

export function partsLeft(parts: BossPart[]): number {
  'worklet';
  let left = 0;
  for (const part of parts) if (part.hp > 0) left += 1;
  return left;
}

// 부품 판정 상자 (inset만큼 그림보다 작게)
export function partBox(part: BossPart, inset = 0): Box {
  'worklet';
  return {
    x: part.x - part.width / 2 + inset,
    y: part.y - part.height / 2 + inset,
    width: part.width - inset * 2,
    height: part.height - inset * 2,
  };
}
