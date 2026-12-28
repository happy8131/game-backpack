import type { DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import type { JungleSpriteName, JungleSprites } from './sprites';

// 동작 그림마다 그릴 크기와 몸 중심. 그림마다 몸이 차지하는 비율이 달라(팔을 들면 몸이 작아짐) 머리 크기가 비슷하게 맞춘 값
// height = 그리는 높이, center = 그림 폭에서 몸 가운데 자리(0~1, 꼬리 때문에 가운데가 아님), down = 아래로 내리는 거리
export type SpritePose = { height: number; center: number; down: number };

function pose(height: number, center: number, down = 0): SpritePose {
  return { height, center, down };
}

const BEAR_WALK = pose(36, 0.52);
const BEAR_CARRY = pose(41, 0.54);
const SQUIRREL_WALK = pose(36, 0.66);
const SQUIRREL_CARRY = pose(37, 0.56);
// 멧돼지·캥거루는 주인공보다 확실히 크게 (2026-12-28 사용자 요청, 약 1.3배). 판정 크기는 그대로
const BOAR_RUN = pose(44, 0.5);
const KANGAROO_HOP = pose(45, 0.52);

export const SPRITE_POSES: Record<JungleSpriteName, SpritePose> = {
  'bear-idle': pose(36, 0.5),
  'bear-walk1': BEAR_WALK,
  'bear-walk2': BEAR_WALK,
  'bear-walk3': BEAR_WALK,
  'bear-walk4': BEAR_WALK,
  'bear-jump': pose(38, 0.5),
  'bear-fall': pose(39, 0.45),
  'bear-roll': pose(31, 0.5, 4),
  'bear-carry': pose(41, 0.46),
  'bear-carry1': BEAR_CARRY,
  'bear-carry2': BEAR_CARRY,
  'bear-carry3': BEAR_CARRY,
  'bear-carry4': BEAR_CARRY,
  'bear-throw': pose(39, 0.42),
  // 덩굴: 손이 덩굴을 잡은 자리에 오게 몸을 내린다
  'bear-vine': pose(42, 0.45, 14),
  'bear-ride': pose(34, 0.42),
  'bear-down': pose(39, 0.5, 4),
  'squirrel-idle': pose(36, 0.66),
  'squirrel-walk1': SQUIRREL_WALK,
  'squirrel-walk2': SQUIRREL_WALK,
  'squirrel-walk3': SQUIRREL_WALK,
  'squirrel-walk4': SQUIRREL_WALK,
  'squirrel-jump': pose(41, 0.5, 4),
  'squirrel-fall': pose(39, 0.5),
  'squirrel-glide': pose(29, 0.6, -2),
  'squirrel-roll': pose(29, 0.5, 3),
  'squirrel-carry': SQUIRREL_CARRY,
  'squirrel-carry1': SQUIRREL_CARRY,
  'squirrel-carry2': SQUIRREL_CARRY,
  'squirrel-carry3': SQUIRREL_CARRY,
  'squirrel-carry4': SQUIRREL_CARRY,
  'squirrel-throw': pose(37, 0.57),
  'squirrel-vine': pose(42, 0.68, 14),
  'squirrel-ride': pose(33, 0.68),
  'squirrel-down': pose(36, 0.55, 4),
  'boar-idle': pose(47, 0.5),
  'boar-run1': BOAR_RUN,
  'boar-run2': BOAR_RUN,
  'boar-run3': BOAR_RUN,
  'boar-run4': BOAR_RUN,
  'boar-jump': pose(49, 0.5),
  'boar-charge': pose(39, 0.48),
  'kangaroo-idle': pose(47, 0.52),
  'kangaroo-hop1': KANGAROO_HOP,
  'kangaroo-hop2': KANGAROO_HOP,
  // 공중에 뜬 칸은 살짝 위로
  'kangaroo-hop3': pose(45, 0.52, -6),
  'kangaroo-hop4': KANGAROO_HOP,
  'kangaroo-jump': pose(58, 0.5, 4),
};

// 발 가운데가 (x, y)에 오게 동작 그림을 그린다 (worklet). spin = 가운데를 축으로 도는 각도(라디안)
export function drawPoseSprite(
  ctx: DrawContext,
  sprites: JungleSprites,
  name: JungleSpriteName,
  x: number,
  y: number,
  face: number,
  spin = 0
): void {
  'worklet';
  const image = sprites[name];
  if (!image) return;
  const spec = SPRITE_POSES[name];
  const width = (spec.height * image.width()) / image.height();
  drawSprite(ctx, image, x + face * (0.5 - spec.center) * width, y + spec.down - spec.height / 2, width, spec.height, {
    flipX: face < 0,
    rotation: spin,
  });
}

// 네 칸 걷기에서 지금 칸 (1~4). distance = 걸은 거리, stride = 한 칸에 가는 거리
export function walkFrame(distance: number, stride: number): 1 | 2 | 3 | 4 {
  'worklet';
  return ((Math.floor(Math.abs(distance) / stride) % 4) + 1) as 1 | 2 | 3 | 4;
}
