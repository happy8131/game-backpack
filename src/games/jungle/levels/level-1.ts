import { fruitArc, fruitBunch, fruitRow, road, roomGround, type JungleLevel } from '../level';

// 1스테이지 "덩굴 숲길" (2026-12-31 정글 맵 개편): 통나무집에서 시작해 완만한 언덕, 낮은 야자수 셋, 두 층 길,
// 야자수를 밟고 오르는 절벽, 바위산 동굴 결승. 걷기·점프·밟기를 익힌다. 밧줄·기둥은 없다 (사용자 요청).
// 비밀의 방: ① 통나무집 문(위로 밀기) ② 야자수 옆 절벽 옆면 (코코넛으로 부수기)
export const LEVEL_1: JungleLevel = {
  length: 3080,
  start: 170,
  finish: 2900,
  scene: 'day',
  ceiling: -140,
  checkpoints: [1060, 1950],
  ground: [
    ...road(0, 215, [
      { flat: 360 },
      { slope: 120, to: 232 },
      { slope: 140, to: 200 },
      { flat: 100 },
      { slope: 130, to: 222 },
      { flat: 60 },
      { gap: 75, to: 215 },
      // 985
      { flat: 145 },
      { slope: 130, to: 185 },
      // 두 층 길 (1260~1640)
      { flat: 420 },
      { slope: 130, to: 215 },
      { flat: 40 },
      { gap: 80, to: 205 },
      // 1930
      { flat: 220 },
      { step: 45 },
      // 절벽 위 2150
      { flat: 230 },
      { slope: 170, to: 130 },
      { slope: 150, to: 208 },
      { flat: 380 },
    ]),
    ...roomGround(3400),
    ...roomGround(3900),
  ],
  platforms: [
    { x: 42, y: 190, width: 72, look: 'hidden' },
    { x: 440, y: 152, width: 74, look: 'palm' },
    { x: 560, y: 110, width: 74, look: 'palm' },
    { x: 690, y: 150, width: 74, look: 'palm' },
    { x: 1290, y: 100, width: 340, look: 'earth' },
    // 절벽으로 오르는 디딤 야자수
    { x: 2042, y: 122, width: 74, look: 'palm' },
    { x: 3490, y: 150, width: 150 },
    { x: 4000, y: 150, width: 130 },
  ],
  doors: [{ x: 80, y: 190, room: 0, look: 'cabin' }],
  bonusRooms: [
    { x: 3400, seconds: 10 },
    { x: 3900, seconds: 10 },
  ],
  walls: [{ x: 2150, height: 46, bonus: 1, cliff: true }],
  enemies: [
    { kind: 'mole', x: 660, minX: 480, maxX: 720 },
    { kind: 'mole', x: 1130, minX: 1090, maxX: 1240 },
    { kind: 'mole', x: 1440, minX: 1290, maxX: 1620 },
    { kind: 'frog', x: 1420, y: 100 },
    { kind: 'mole', x: 1980, minX: 1945, maxX: 2070 },
    { kind: 'frog', x: 2290 },
    { kind: 'beetle', x: 2560, minX: 2400, maxX: 2690 },
    { kind: 'mole', x: 2790, minX: 2710, maxX: 2860 },
  ],
  coconuts: [{ x: 1330 }, { x: 1985 }, { x: 2440 }],
  boxes: [
    { kind: 'partner', x: 260 },
    { kind: 'partner', x: 1080 },
    { kind: 'partner', x: 2200 },
  ],
  cannons: [],
  vines: [],
  letters: [
    { x: 477, y: 92 },
    { x: 1460, y: 52 },
    { x: 1890, y: 118 },
    { x: 2470, y: 62 },
  ],
  statues: [
    // 길에서 보이는 곳 (위층 길), 가운데 야자수 위, 통나무집 비밀의 방
    { kind: 'boar', x: 1590, y: 100 },
    { kind: 'kangaroo', x: 597, y: 110 },
    { kind: 'boar', x: 3565, y: 150 },
  ],
  balloons: [
    { kind: 'red', x: 2340, y: -20 },
    { kind: 'green', x: 4065, y: 105 },
  ],
  fruits: [
    ...fruitRow(300, 195, 3),
    ...fruitRow(455, 132, 3),
    ...fruitRow(705, 130, 3),
    ...fruitArc(900, 185, 4, 95, 55),
    ...fruitRow(1310, 80, 5),
    ...fruitRow(1380, 165, 4),
    ...fruitRow(1545, 165, 3),
    ...fruitArc(1835, 180, 4, 105, 55),
    // 야자수를 밟고 절벽으로
    ...fruitRow(2057, 102, 3),
    ...fruitRow(2230, 25, 4),
    fruitBunch(2620, 120),
    ...fruitRow(2720, 188, 4),
    // 통나무집 방
    ...fruitRow(3480, 195, 8, 26),
    ...fruitRow(3510, 130, 2, 100),
    // 벽 뒤 방
    ...fruitRow(3980, 195, 8, 26),
    ...fruitArc(3990, 130, 5, 150, 50),
  ],
};
