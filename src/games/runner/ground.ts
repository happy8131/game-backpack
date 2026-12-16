import { SLOPE_SPEED_EFFECT, SLOPE_SPEED_LIMIT } from './physics';

// 땅 모양 (2026-12-17 추가): 높이가 다른 땅 조각을 코스 순서대로 잇는다. 평지·오르막·내리막·계단·돌기둥.
// 조각 사이가 비어 있으면 돌기둥 사이 틈(빠지면 바로 실패). 구덩이·물은 조각 위에 따로 있다(terrain.ts).
// 코스를 짤 때(JS)와 매 프레임(worklet) 모두 쓴다

export type GroundPiece = {
  // 코스 위 왼쪽 끝과 폭, 왼쪽·오른쪽 끝 윗면 높이 (화면 좌표, 둘이 다르면 비탈)
  x: number;
  width: number;
  top0: number;
  top1: number;
  // 돌기둥 구간의 돌 조각 (그리기만 다름)
  stone: boolean;
};

// x가 놓인 조각 번호 (없으면 -1). 조각은 x 순서라 반씩 나눠 찾는다
export function pieceIndexAt(pieces: GroundPiece[], x: number): number {
  'worklet';
  let low = 0;
  let high = pieces.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const piece = pieces[middle];
    if (x < piece.x) high = middle - 1;
    else if (x >= piece.x + piece.width) low = middle + 1;
    else return middle;
  }
  return -1;
}

export function pieceTop(piece: GroundPiece, x: number): number {
  'worklet';
  if (piece.top0 === piece.top1) return piece.top0;
  return piece.top0 + ((piece.top1 - piece.top0) * (x - piece.x)) / piece.width;
}

// x의 땅 윗면 높이 (틈이면 null)
export function groundTopAt(pieces: GroundPiece[], x: number): number | null {
  'worklet';
  const index = pieceIndexAt(pieces, x);
  return index < 0 ? null : pieceTop(pieces[index], x);
}

// 틈 바닥 기준: 틈 양쪽 땅 중 낮은 쪽 높이 (여기보다 더 떨어지면 빠진 것)
export function gapFloor(pieces: GroundPiece[], x: number, fallback: number): number {
  'worklet';
  let floor = fallback;
  let found = false;
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (piece.x + piece.width <= x) {
      floor = piece.top1;
      found = true;
      continue;
    }
    if (piece.x > x) {
      return found ? Math.max(floor, piece.top0) : piece.top0;
    }
  }
  return floor;
}

// 비탈 위 달리기 속도 배율: 오르막은 느리게, 내리막은 빠르게
export function slopeSpeedAt(pieces: GroundPiece[], x: number): number {
  'worklet';
  const index = pieceIndexAt(pieces, x);
  if (index < 0) return 1;
  const piece = pieces[index];
  if (piece.top0 === piece.top1) return 1;
  // 화면 좌표라 오르막이면 기울기가 음수
  const grade = (piece.top1 - piece.top0) / piece.width;
  return Math.min(SLOPE_SPEED_LIMIT.max, Math.max(SLOPE_SPEED_LIMIT.min, 1 + grade * SLOPE_SPEED_EFFECT));
}
