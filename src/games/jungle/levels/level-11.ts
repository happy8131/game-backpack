import { fruitArc, fruitRow, type JungleLevel } from '../level';

// 11스테이지 "물보라 강가" (19-3c3, 폭포 월드 첫 코스): 처음 나오는 거북(가까이 가면 콱 문다, 구르면 다침),
// 오른쪽으로 떠내려가는 통나무를 타고 강(1300~1700)을 건넌다. 물에 빠지면 목숨 -1
export const LEVEL_11: JungleLevel = {
  theme: 'waterfall',
  pace: 1.15,
  length: 3200,
  start: 60,
  finish: 3100,
  checkpoints: [1750, 2450],
  ground: [
    { x: 0, width: 620, top: 215 },
    { x: 700, width: 600, top: 215 },
    { x: 1700, width: 600, top: 215 },
    { x: 2370, width: 830, top: 215 },
  ],
  platforms: [
    { x: 420, y: 150, width: 70 },
    { x: 2600, y: 150, width: 80 },
  ],
  // 통나무 셋: 왼쪽 강둑 밑(1250)에서 나와 오른쪽 강둑 밑(1750)으로
  logs: [
    { x: 1250, from: 1250, to: 1750, speed: 61, width: 84 },
    { x: 1416, from: 1250, to: 1750, speed: 61, width: 84 },
    { x: 1583, from: 1250, to: 1750, speed: 61, width: 84 },
  ],
  enemies: [
    { kind: 'turtle', x: 450, minX: 300, maxX: 600 },
    { kind: 'frog', x: 900 },
    { kind: 'turtle', x: 1100, minX: 980, maxX: 1200 },
    { kind: 'turtle', x: 2000, minX: 1820, maxX: 2260 },
    { kind: 'mole', x: 2650, minX: 2450, maxX: 2800 },
    { kind: 'turtle', x: 2900, minX: 2820, maxX: 3050 },
    { kind: 'parrot', x: 2700, y: 140, minX: 2500, maxX: 2900 },
  ],
  coconuts: [{ x: 780 }],
  boxes: [
    { kind: 'partner', x: 150 },
  ],
  cannons: [],
  vines: [],
  letters: [
    { x: 455, y: 118 },
    { x: 1500, y: 150 },
    { x: 2345, y: 160 },
    { x: 2640, y: 118 },
  ],
  balloons: [{ kind: 'red', x: 1500, y: 110 }],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(430, 130, 3),
    ...fruitArc(620, 160, 4, 80, 40),
    ...fruitRow(760, 195, 5),
    ...fruitRow(1340, 180, 8, 40),
    ...fruitRow(1760, 195, 5),
    ...fruitArc(2300, 160, 4, 90, 40),
    ...fruitRow(2610, 130, 3),
    ...fruitRow(2860, 195, 5),
  ],
};
