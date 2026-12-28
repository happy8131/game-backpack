import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 12스테이지 "통나무 급류" (19-3c3): 첫 강(700~1100)은 통나무가 거꾸로(왼쪽으로) 흘러와 통나무에서 통나무로 뛰어 건너고,
// 둘째 강(2300~2800)은 오른쪽으로 흘러간다. 강 사이 땅에서 앵무새가 씨앗을 뱉는다. 깨지는 벽(1500) 뒤에 보너스 방
export const LEVEL_12: JungleLevel = {
  theme: 'waterfall',
  pace: 1.15,
  length: 3600,
  start: 60,
  finish: 3500,
  checkpoints: [1850, 2850],
  ground: [
    { x: 0, width: 700, top: 215 },
    { x: 1100, width: 600, top: 215 },
    { x: 1770, width: 530, top: 215 },
    { x: 2800, width: 800, top: 215 },
    // 보너스 방 (3900~4240)
    { x: 3870, width: 30, top: 0 },
    { x: 3900, width: 340, top: 215 },
    { x: 4240, width: 30, top: 0 },
  ],
  platforms: [
    { x: 1250, y: 150, width: 70 },
    { x: 3960, y: 160, width: 70 },
    { x: 4100, y: 130, width: 70 },
  ],
  logs: [
    // 왼쪽으로: 오른쪽 강둑 밑(1150)에서 나와 왼쪽 강둑 밑(650)으로
    { x: 1150, from: 1150, to: 650, speed: -55, width: 74 },
    { x: 1025, from: 1150, to: 650, speed: -55, width: 74 },
    { x: 900, from: 1150, to: 650, speed: -55, width: 74 },
    { x: 775, from: 1150, to: 650, speed: -55, width: 74 },
    // 오른쪽으로
    { x: 2250, from: 2250, to: 2850, speed: 72, width: 94 },
    { x: 2370, from: 2250, to: 2850, speed: 72, width: 94 },
    { x: 2490, from: 2250, to: 2850, speed: 72, width: 94 },
    { x: 2610, from: 2250, to: 2850, speed: 72, width: 94 },
    { x: 2730, from: 2250, to: 2850, speed: 72, width: 94 },
  ],
  enemies: [
    { kind: 'turtle', x: 450, minX: 300, maxX: 590 },
    { kind: 'parrot', x: 1300, y: 140, minX: 1150, maxX: 1460 },
    { kind: 'turtle', x: 1350, minX: 1200, maxX: 1480 },
    { kind: 'frog', x: 1650 },
    { kind: 'turtle', x: 2050, minX: 1900, maxX: 2280 },
    { kind: 'parrot', x: 2000, y: 140, minX: 1850, maxX: 2250 },
    { kind: 'turtle', x: 3100, minX: 2950, maxX: 3250 },
    { kind: 'mole', x: 3350, minX: 3270, maxX: 3450 },
    { kind: 'frog', x: 3220 },
  ],
  coconuts: [{ x: 1180 }],
  boxes: [
    { kind: 'partner', x: 150 },
    { kind: 'partner', x: 2880 },
  ],
  cannons: [],
  vines: [],
  walls: [{ x: 1500, height: 44, bonus: 0 }],
  bonusRooms: [{ x: 3900, seconds: 10 }],
  letters: [
    { x: 900, y: 175 },
    { x: 1285, y: 118 },
    { x: 2550, y: 175 },
    { x: 4135, y: 95 },
  ],
  balloons: [
    { kind: 'red', x: 1285, y: 85 },
    { kind: 'green', x: 4200, y: 120 },
  ],
  fruits: [
    ...fruitRow(120, 195, 5),
    ...fruitRow(760, 185, 6, 50),
    ...fruitRow(1130, 195, 3),
    ...fruitRow(1260, 130, 3),
    ...fruitArc(1700, 160, 4, 90, 40),
    ...fruitRow(1830, 195, 5),
    ...fruitRow(2330, 185, 8, 55),
    fruitBunch(2830, 160),
    ...fruitRow(2900, 195, 6),
    // 보너스 방
    ...fruitRow(3930, 195, 6),
    ...fruitRow(3972, 140, 3),
    ...fruitRow(4112, 110, 3),
  ],
};
