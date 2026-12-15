import { strokeCircle, type DrawContext } from './drawing';

// 충격파 고리 효과 (액션 게임 공통): 한 점에서 퍼지며 옅어지는 원 테두리

export type Ring = {
  x: number;
  y: number;
  // 다 퍼졌을 때 반지름
  maxRadius: number;
  // 남은 시간과 처음 시간
  life: number;
  maxLife: number;
  color: string;
  width: number;
};

export function spawnRing(
  rings: Ring[],
  x: number,
  y: number,
  maxRadius: number,
  color: string,
  life = 0.35,
  width = 3
): void {
  'worklet';
  rings.push({ x, y, maxRadius, life, maxLife: life, color, width });
}

// 시간이 다 된 고리는 뺀다
export function updateRings(rings: Ring[], dt: number): Ring[] {
  'worklet';
  const alive: Ring[] = [];
  for (const ring of rings) {
    ring.life -= dt;
    if (ring.life > 0) alive.push(ring);
  }
  return alive;
}

export function drawRings(ctx: DrawContext, rings: readonly Ring[]): void {
  'worklet';
  for (const ring of rings) {
    const progress = 1 - ring.life / ring.maxLife;
    // 빠르게 퍼졌다가 천천히 멈추고, 퍼질수록 옅어진다
    const radius = ring.maxRadius * (1 - (1 - progress) * (1 - progress));
    strokeCircle(ctx, { x: ring.x, y: ring.y, radius }, ring.color, ring.width * (1 - progress * 0.6), 1 - progress);
  }
}
