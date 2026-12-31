import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { BIRD_STRIDE, GALLOP_STRIDE, HOP_STRIDE, type RideMotion } from './draw-rides';
import type { HeroKind } from './heroes';
import { BUTT_DOWN_SECONDS, BUTT_SECONDS } from './impacts';
import { FLAP_SECONDS, type RideKind } from './ride-specs';
import { walkFrame } from './sprite-poses';
import type { JungleSprites } from './sprites';

// 동물을 탄 주인공 (worklet, 2027-01-01). 몸통은 등 뒤로, 가까운 다리·팔만 앞으로 겹쳐 그린 그림 한 장에 동작이 가로로 늘어서 있다
// 만드는 도구: preview/jungle/codixel/tools/stage/riders.js, export-riding.js

const CELL_W = 118;
const CELL_H = 110;
// 발바닥 줄
const FEET = 106;
// 칸마다 몸 가운데 자리. 멧돼지: 서기, 달리기 넷, 뛰어오름, 내려옴, 돌진, 박기, 치켜들기 / 캥거루: 서기, 깡충 넷, 뛰어오름, 내려옴
const CENTERS: Record<RideKind, readonly number[]> = {
  boar: [54, 59, 59, 59, 59, 55, 55, 59, 59, 59],
  kangaroo: [57, 62, 62, 62, 62, 55, 55],
  // 서기, 달리기 넷, 날개 위·가운데·아래
  peacock: [50, 50, 50, 50, 50, 50, 50, 50],
};
// 공작새: 톡 누르면 날개를 내리쳤다가 되올린다. 누르고 있으면 옆으로 펴고 내려온다
const WING_UP_CELL = 5;
const WING_MIDDLE_CELL = 6;
const WING_DOWN_CELL = 7;
const STRIDES: Record<RideKind, number> = { boar: GALLOP_STRIDE, kangaroo: HOP_STRIDE, peacock: BIRD_STRIDE };

function wingCell(flapTime: number, vy: number): number {
  'worklet';
  if (flapTime > FLAP_SECONDS * 0.5) return WING_DOWN_CELL;
  if (flapTime > 0) return WING_MIDDLE_CELL;
  return vy > 0 && vy <= 115 ? WING_MIDDLE_CELL : WING_UP_CELL;
}
const JUMP_CELL = 5;
const FALL_CELL = 6;
const CHARGE_CELL = 7;
const BUTT_DOWN_CELL = 8;
const BUTT_UP_CELL = 9;
// 들이받을 때 앞으로 내미는 거리
const BUTT_LUNGE = 4;
// 캥거루는 공중에서 다리를 길게 뻗어 조금 내려 그린다 (sprite-poses의 kangaroo-jump와 같다)
const KANGAROO_AIR_DOWN = 4.18;
// 이보다 빠르게 떨어지면 엉덩이가 뜨는 그림
const FALL_SPEED = 60;

export function drawRiding(
  ctx: DrawContext,
  sprites: JungleSprites,
  hero: HeroKind,
  kind: RideKind,
  motion: RideMotion,
  walkCycle: number,
  vy: number,
  x: number,
  y: number,
  face: number,
  buttTime: number,
  flapTime: number
): void {
  'worklet';
  let cell = 0;
  if (motion === 'charge') cell = CHARGE_CELL;
  else if (motion === 'air' && kind === 'peacock') cell = wingCell(flapTime, vy);
  else if (motion === 'air') cell = vy > FALL_SPEED ? FALL_CELL : JUMP_CELL;
  else if (motion === 'moving') cell = walkFrame(walkCycle, STRIDES[kind]);
  let lunge = 0;
  if (kind === 'boar' && buttTime > 0) {
    const up = BUTT_SECONDS - BUTT_DOWN_SECONDS;
    cell = buttTime > up ? BUTT_DOWN_CELL : BUTT_UP_CELL;
    lunge = BUTT_LUNGE * Math.min(1, buttTime / up) * face;
  }
  const center = face < 0 ? CELL_W - CENTERS[kind][cell] : CENTERS[kind][cell];
  const down = kind === 'kangaroo' && motion === 'air' ? KANGAROO_AIR_DOWN : 0;
  drawCell(ctx, sprites[`ride-${hero}-${kind}`], cell * CELL_W, 0, CELL_W, CELL_H, x + lunge - center / DOT, y + down - FEET / DOT, { flip: face < 0 });
}
