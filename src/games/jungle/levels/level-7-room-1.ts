import { fruitBunch, road, type CannonPlacement, type GroundPiece } from '../level';

// 7스테이지 첫 번째 비밀의 방 (2027-01-02): 기둥과 들보를 격자로 짠 어두운 방에 대포통 네 개가 네모로 떠 있다.
// 첫 통에 뛰어들면 같은 통을 두 번씩 쓰며 저절로 돈다: 위 → 오른쪽 → 아래 → 왼쪽 → 대각선(큰 송이) → 아래 → 바닥.
// 통 사이가 화면보다 멀어 다음 통은 안 보이고, 쏘는 대로 화면이 따라가며 나타난다 (2027-01-02 사용자 결정).
// 출구로 나가면 입구가 뚫린 절벽 위 공중에서 떨어져 내려선다

const X = 8100;
// 통 자리 (방 왼쪽에서부터)
const LEFT = 140;
const RIGHT = 540;
const TOP = -330;
const BOTTOM = 100;
// 왼쪽 아래 통에서 오른쪽 위 통으로 겨누는 방향 (도)
const DIAGONAL = (Math.atan2(TOP - BOTTOM, RIGHT - LEFT) * 180) / Math.PI;

export const ROOM_1 = { x: X, width: 700, start: 62, exit: 640, ceiling: -480, follow: true, drop: { x: 3290, y: -200 } };

export const ROOM_1_GROUND: GroundPiece[] = [
  ...road(X - 150, -700, [{ flat: 190 }, { step: 215 }, { flat: 140 }]),
  ...road(X + 490, 215, [{ flat: 150 }, { step: -700 }, { flat: 230 }]),
];

export const ROOM_1_CANNONS: CannonPlacement[] = [
  // 기다리는 동안은 아래를 보고, 들어가면 위로 돈다
  { kind: 'auto', look: 'barrel', x: X + LEFT, y: BOTTOM, angle: 90, shots: [-90, DIAGONAL] },
  { kind: 'auto', look: 'barrel', x: X + LEFT, y: TOP, angle: 0, shots: [0] },
  { kind: 'auto', look: 'barrel', x: X + RIGHT, y: TOP, angle: 90, shots: [90, 90] },
  { kind: 'auto', look: 'barrel', x: X + RIGHT, y: BOTTOM, angle: 180, shots: [180, 90] },
];

// 통에서 통까지 from~to(0~1)에 과일을 고르게
function between(ax: number, ay: number, bx: number, by: number, count: number, from: number, to: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = from + ((to - from) * i) / (count - 1);
    return { x: X + ax + (bx - ax) * t, y: ay + (by - ay) * t };
  });
}

export const ROOM_1_FRUITS = [
  ...between(LEFT, BOTTOM, LEFT, TOP, 5, 0.16, 0.84),
  ...between(LEFT, TOP, RIGHT, TOP, 5, 0.16, 0.84),
  ...between(RIGHT, TOP, RIGHT, BOTTOM, 5, 0.16, 0.84),
  ...between(RIGHT, BOTTOM, LEFT, BOTTOM, 5, 0.16, 0.84),
  ...between(LEFT, BOTTOM, RIGHT, TOP, 3, 0.16, 0.36),
  fruitBunch(X + (LEFT + RIGHT) / 2, (TOP + BOTTOM) / 2),
  ...between(LEFT, BOTTOM, RIGHT, TOP, 3, 0.64, 0.84),
  { x: X + RIGHT, y: 150 },
  { x: X + RIGHT, y: 178 },
];
