import { fruitArc, fruitBunch, fruitRow, road, roomGround, type JungleLevel } from '../level';

// 2스테이지 "코코넛 언덕" (2026-12-31 정글 맵 개편): 세 층 계단 길(코코넛을 들고 올라가 던지기), 멧돼지로 달리는 물결 언덕, 징검다리 구덩이.
// 멧돼지가 나오는 맵에는 밧줄을 두지 않는다 (탄 채로는 못 매달림, 사용자 요청).
// 비밀의 방: 구덩이 뒤 계단식 절벽 두 곳의 옆면. 멧돼지 돌진이나 코코넛으로 부수면 굴이 뚫린다 (탄 채로도 들어감)
export const LEVEL_2: JungleLevel = {
  length: 3680,
  start: 60,
  finish: 3510,
  scene: 'gold',
  ceiling: -190,
  checkpoints: [1255, 2370],
  ground: [
    ...road(0, 215, [
      { flat: 300 },
      { slope: 130, to: 182 },
      // 세 층 길 (430~1010)
      { flat: 580 },
      { slope: 110, to: 215 },
      { flat: 30 },
      { gap: 85 },
      // 1235 → 멧돼지 언덕
      { flat: 215 },
      { slope: 120, to: 172 },
      { slope: 120, to: 215 },
      { slope: 120, to: 172 },
      { slope: 120, to: 215 },
      { flat: 90 },
      { gap: 95, to: 200 },
      // 2115
      { flat: 190 },
      // 첫째 계단 2305 (비밀의 방 ①)
      { step: 138 },
      { slope: 150, to: 124 },
      { flat: 60 },
      // 둘째 계단 2515 (비밀의 방 ②)
      { step: 62 },
      { flat: 90 },
      { slope: 170, to: 150 },
      { slope: 130, to: 215 },
      { flat: 60 },
      // 징검다리 (3035~3095): 멧돼지를 탄 채로도 뛰어 건넌다
      { gap: 70 },
      { flat: 60 },
      { gap: 70 },
      // 3165
      { flat: 515 },
    ]),
    ...roomGround(3900),
    ...roomGround(4400),
  ],
  platforms: [
    { x: 500, y: 102, width: 400, look: 'earth' },
    { x: 600, y: 22, width: 330, look: 'earth' },
    { x: 960, y: 90, width: 74, look: 'palm' },
    { x: 3240, y: 145, width: 74, look: 'palm' },
    { x: 4040, y: 150, width: 90 },
    { x: 4480, y: 155, width: 80 },
    { x: 4600, y: 125, width: 80 },
  ],
  enemies: [
    { kind: 'mole', x: 250, minX: 200, maxX: 420 },
    { kind: 'mole', x: 640, minX: 540, maxX: 860 },
    { kind: 'mole', x: 700, minX: 540, maxX: 860 },
    { kind: 'beetle', x: 780, y: 102, minX: 640, maxX: 880 },
    { kind: 'frog', x: 760, y: 22 },
    { kind: 'beetle', x: 860, y: 22, minX: 800, maxX: 915 },
    // 멧돼지로 들이받는 언덕
    { kind: 'mole', x: 1520, minX: 1460, maxX: 1680 },
    { kind: 'beetle', x: 1640, minX: 1500, maxX: 1760 },
    { kind: 'mole', x: 1760, minX: 1640, maxX: 1920 },
    { kind: 'beetle', x: 1880, minX: 1700, maxX: 1990 },
    { kind: 'mole', x: 2690, minX: 2610, maxX: 2880 },
    { kind: 'frog', x: 2565 },
    { kind: 'beetle', x: 3260, minX: 3210, maxX: 3350 },
    { kind: 'mole', x: 3410, minX: 3350, maxX: 3470 },
  ],
  ironBarrels: true,
  coconuts: [{ x: 460 }, { x: 540, y: 102 }, { x: 2160 }, { x: 2430 }, { x: 3190 }],
  boxes: [
    { kind: 'partner', x: 150 },
    { kind: 'partner', x: 1300 },
    { kind: 'boar', x: 1380 },
    { kind: 'partner', x: 2400 },
  ],
  cannons: [],
  vines: [],
  walls: [
    { x: 2305, height: 46, bonus: 0, cliff: true },
    { x: 2515, height: 46, bonus: 1, cliff: true },
  ],
  bonusRooms: [
    { x: 3900, seconds: 10 },
    { x: 4400, seconds: 12 },
  ],
  letters: [
    { x: 700, y: 62 },
    { x: 1690, y: 90 },
    { x: 3065, y: 130 },
    { x: 4085, y: 110 },
  ],
  statues: [
    // 셋째 층 끝, 높은 야자수 위, 둘째 절벽 굴
    { kind: 'boar', x: 890, y: 22 },
    { kind: 'kangaroo', x: 3277, y: 145 },
    { kind: 'boar', x: 4690, y: 215 },
  ],
  balloons: [
    { kind: 'red', x: 997, y: 22 },
    { kind: 'green', x: 4640, y: 80 },
  ],
  fruits: [
    ...fruitRow(330, 165, 4),
    ...fruitRow(570, 160, 6),
    ...fruitRow(560, 82, 6),
    ...fruitRow(640, 2, 5),
    ...fruitArc(1150, 185, 5, 90, 60),
    fruitBunch(1570, 110),
    ...fruitRow(1420, 190, 3),
    ...fruitArc(2010, 175, 5, 110, 60),
    ...fruitRow(2325, 112, 3),
    ...fruitRow(2535, 42, 3),
    ...fruitArc(2970, 185, 4, 60, 50),
    ...fruitArc(3100, 185, 4, 60, 50),
    ...fruitRow(3360, 195, 5),
    ...fruitRow(3980, 195, 7, 26),
    ...fruitArc(4000, 130, 5, 170, 60),
    ...fruitRow(4470, 195, 7, 28),
    ...fruitRow(4495, 135, 3),
  ],
};
