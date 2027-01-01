import type { GroundPiece, PlatformPiece, RoofPiece } from './level';

// 땅·발판 판정 (worklet). 땅 조각은 위(top)부터 화면 아래 끝까지 꽉 찬 덩어리, 발판은 위에만 설 수 있는 얇은 판.
// 비탈 (2026-12-31 정글 맵 개편): 땅 조각에 end가 있으면 왼쪽 top에서 오른쪽 end까지 부드럽게 휘어 이어진다.
// 비탈과 높이가 맞닿은 조각은 joinL·joinR로 표시해 두고(world.ts), 이어진 쪽은 벽으로 보지 않는다

// 비탈에서 몸을 땅에 붙여 주는 높이 차이
const SLOPE_STICK = 12;

// 조각 안 x 자리의 윗면 높이
export function pieceTop(piece: GroundPiece, x: number): number {
  'worklet';
  if (piece.end === undefined) return piece.top;
  const t = Math.max(0, Math.min(1, (x - piece.x) / piece.width));
  return piece.top + (piece.end - piece.top) * t * t * (3 - 2 * t);
}

// 비탈이거나 비탈과 이어진 조각인지
function isRolling(piece: GroundPiece): boolean {
  'worklet';
  return piece.end !== undefined || piece.joinL === true || piece.joinR === true;
}

// 몸(left~right)이 이 조각 위에 걸쳐 있는지. 이어진 쪽은 몸 가운데로, 끊긴 쪽은 몸 끝으로 본다
function overPiece(piece: GroundPiece, left: number, right: number): boolean {
  'worklet';
  const center = (left + right) / 2;
  if (piece.joinL ? center < piece.x : right <= piece.x) return false;
  return !(piece.joinR ? center > piece.x + piece.width : left >= piece.x + piece.width);
}

// x 자리의 땅 위 높이 (구덩이면 null)
export function groundTopAt(ground: readonly GroundPiece[], x: number): number | null {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (x >= piece.x && x <= piece.x + piece.width) return pieceTop(piece, x);
  }
  return null;
}

// 비탈에 서 있으면 지금 x의 윗면 높이로 붙인다 (비탈이 아니면 그대로)
export function stickToSlope(ground: readonly GroundPiece[], x: number, bottom: number): number {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (!isRolling(piece) || x < piece.x || x > piece.x + piece.width) continue;
    const top = pieceTop(piece, x);
    if (Math.abs(top - bottom) <= SLOPE_STICK) return top;
  }
  return bottom;
}

// 발밑(x, 발 높이 y)이 얼음 땅인지 (19-3c4)
export function iceUnder(ground: readonly GroundPiece[], x: number, y: number): boolean {
  'worklet';
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (x >= piece.x && x <= piece.x + piece.width && Math.abs(pieceTop(piece, x) - y) < 1.5) return piece.ice === true;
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
    if (right <= piece.x || left >= piece.x + piece.width) continue;
    if (isRolling(piece)) {
      // 이어진 쪽은 막지 않고, 몸 가운데가 이미 조각 안이면 벽이 아니다
      const center = (left + right) / 2;
      if (moving > 0 && (piece.joinL || center >= piece.x)) continue;
      if (moving <= 0 && (piece.joinR || center <= piece.x + piece.width)) continue;
      if (bottom <= pieceTop(piece, center) + 0.5) continue;
    } else if (bottom <= piece.top + 0.5) continue;
    // 오른쪽으로 가다 왼쪽 벽에, 왼쪽으로 가다 오른쪽 벽에
    return moving > 0 ? piece.x : piece.x + piece.width;
  }
  return null;
}

// 몸(left~right, 머리 높이 head)이 파고든 낮은 천장 (없으면 null)
export function roofAt(roofs: readonly RoofPiece[], left: number, right: number, head: number): RoofPiece | null {
  'worklet';
  for (let i = 0; i < roofs.length; i++) {
    const roof = roofs[i];
    if (right > roof.x && left < roof.x + roof.width && head < roof.bottom) return roof;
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
    if (!overPiece(piece, left, right)) continue;
    const top = pieceTop(piece, (left + right) / 2);
    // 비탈을 오르며 떨어질 때는 옆으로 간 만큼 땅이 높아져서 조금 더 봐준다
    const slack = isRolling(piece) ? SLOPE_STICK : 0.5;
    if (prevBottom <= top + slack && bottom >= top) {
      if (best === null || top < best) best = top;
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
    if (overPiece(piece, left, right) && Math.abs(bottom - pieceTop(piece, (left + right) / 2)) < 1) return true;
  }
  for (let i = 0; i < platforms.length; i++) {
    const plat = platforms[i];
    if (right > plat.x && left < plat.x + plat.width && Math.abs(bottom - plat.y) < 1) return true;
  }
  return false;
}
