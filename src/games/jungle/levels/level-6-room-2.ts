import { fruitBunch, road, type CannonPlacement, type GroundPiece } from '../level';

// 6스테이지 두 번째 비밀의 방 (2027-01-01): 첫 통에 뛰어들면 통 아홉 개가 차례로 쏘아 준다.
// 마지막 통은 아래로 떨어뜨리고, 걸어서 출구 굴로 나간다. 통마다 다음 통을 정확히 겨눈다

const X = 6900;
const BARRELS = [
  [150, 108], [315, -35], [465, 140], [610, -40], [750, 140], [750, -115], [970, -115], [970, 140], [1135, 50],
] as const;
// 다음 통까지 가는 길 위의 과일 수
const PATH_FRUITS = [2, 3, 3, 3, 4, 3, 3, 2];

export const ROOM_2 = { x: X, width: 1310, start: 62, exit: 1230, ceiling: -275, pit: { from: 200, to: 1060 } };

export const ROOM_2_GROUND: GroundPiece[] = [
  ...road(X - 150, -500, [{ flat: 190 }, { step: 215 }, { flat: 160 }]),
  ...road(X + 1060, 215, [{ flat: 170 }, { step: -500 }, { flat: 230 }]),
];

export const ROOM_2_CANNONS: CannonPlacement[] = BARRELS.map(([x, y], i) => {
  const next = BARRELS[i + 1];
  const angle = next ? (Math.atan2(next[1] - y, next[0] - x) * 180) / Math.PI : 90;
  return { kind: 'auto', look: 'barrel', x: X + x, y, angle };
});

export const ROOM_2_FRUITS = [
  ...PATH_FRUITS.flatMap((count, i) =>
    Array.from({ length: count }, (_, k) => {
      const t = ((k + 1) / (count + 1)) * 0.72 + 0.14;
      const [ax, ay] = BARRELS[i];
      const [bx, by] = BARRELS[i + 1];
      return { x: X + ax + (bx - ax) * t, y: ay + (by - ay) * t };
    })
  ),
  fruitBunch(X + 1135, 190),
];
