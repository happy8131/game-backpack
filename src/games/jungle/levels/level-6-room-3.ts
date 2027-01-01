import { road, type GroundPiece, type TirePlacement } from '../level';

// 6스테이지 세 번째 비밀의 방 (2027-01-01): 타이어를 얹은 작은 바위섬이 낭떠러지 위에 떠 있다.
// 처음 밟으면 오른쪽으로 움직이고, 그 위에서 튀며 과일을 먹다가 끝에서 오른쪽 턱으로 뛰어내린다.
// 출구로 나가면 코스 앞쪽 4150 절벽을 빵 뚫고 나와 뱀·박쥐 위로 날아간다 (떨어졌으면 들어간 자리로)

const X = 8750;
const COLUMNS = 12;
// 맨 아랫줄은 살짝 튀어도, 윗줄은 점프를 눌러야 닿는다
const ROWS = [118, 66, 14, -38];

export const ROOM_3 = { x: X, width: 1260, start: 62, exit: 1180, ceiling: -70, pit: { from: 210, to: 1030 }, dark: true, pillars: [120, 1105], blast: { x: 4150, y: 205, vx: 270, vy: -760 } };

export const ROOM_3_GROUND: GroundPiece[] = [
  ...road(X - 150, -500, [{ flat: 190 }, { step: 215 }, { flat: 170 }]),
  ...road(X + 1030, 215, [{ flat: 150 }, { step: -500 }, { flat: 230 }]),
];

export const ROOM_3_TIRE: TirePlacement = { x: X + 275, y: 190, isle: { to: X + 960, speed: 70 } };

export const ROOM_3_FRUITS = Array.from({ length: COLUMNS }, (_, i) => ROWS.map((y) => ({ x: X + 370 + i * 50, y }))).flat();
