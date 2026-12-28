import type { GroundPiece, PlatformPiece } from './level';

// 땅·발판 판정 (worklet). 땅 조각은 위(top)부터 화면 아래 끝까지 꽉 찬 덩어리, 발판은 위에만 설 수 있는 얇은 판

// x 자리의 땅 위 높이 (구덩이면 null)
export function groundTopAt(ground: readonly GroundPiece[], x: number): number | null {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (x >= piece.x && x <= piece.x + piece.width) return piece.top;
  }
  return null;
}

// 발밑(x, 발 높이 y)이 얼음 땅인지 (19-3c4)
export function iceUnder(ground: readonly GroundPiece[], x: number, y: number): boolean {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (x >= piece.x && x <= piece.x + piece.width && Math.abs(piece.top - y) < 1.5) return piece.ice === true;
  }
  return false;
}

// 몸(left~right)이 옆으로 움직이다 부딪히는 땅 조각이 있으면 막힌 x를 돌려준다.
// 발 높이(bottom)가 땅 위보다 아래인 조각만 벽이다 (살짝 낮은 턱은 걸어서 올라가지 않고 막힌다)
export function blockHorizontal(
  ground: readonly GroundPiece[],
  left: number,
  right: number,
  bottom: number,
  moving: number
): number | null {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (bottom <= piece.top + 0.5) continue;
    if (right <= piece.x || left >= piece.x + piece.width) continue;
    // 오른쪽으로 가다 왼쪽 벽에, 왼쪽으로 가다 오른쪽 벽에
    return moving > 0 ? piece.x : piece.x + piece.width;
  }
  return null;
}

// 떨어지는 중 이번 프레임에 내려선 높이 (이전 발 높이 prevBottom → 지금 bottom). 땅과 발판 모두
export function landingTop(
  ground: readonly GroundPiece[],
  platforms: readonly PlatformPiece[],
  left: number,
  right: number,
  prevBottom: number,
  bottom: number
): number | null {
  'worklet';
  let best: number | null = null;
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (right <= piece.x || left >= piece.x + piece.width) continue;
    if (prevBottom <= piece.top + 0.5 && bottom >= piece.top) {
      if (best === null || piece.top < best) best = piece.top;
    }
  }
  for (let i = 0; i < platforms.length; i++) {
    const plat = platforms[i];
    if (right <= plat.x || left >= plat.x + plat.width) continue;
    if (prevBottom <= plat.y + 0.5 && bottom >= plat.y) {
      if (best === null || plat.y < best) best = plat.y;
    }
  }
  return best;
}

// 서 있는 발밑이 아직 땅·발판인지 (걸어서 끝을 벗어나면 떨어진다)
export function supportAt(
  ground: readonly GroundPiece[],
  platforms: readonly PlatformPiece[],
  left: number,
  right: number,
  bottom: number
): boolean {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (right > piece.x && left < piece.x + piece.width && Math.abs(bottom - piece.top) < 1) return true;
  }
  for (let i = 0; i < platforms.length; i++) {
    const plat = platforms[i];
    if (right > plat.x && left < plat.x + plat.width && Math.abs(bottom - plat.y) < 1) return true;
  }
  return false;
}
