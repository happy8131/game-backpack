import { fruitArc, fruitRow, type JungleLevel } from '../level';

// 1스테이지: 걷기·점프·밟기를 익힌다 (두더지·개구리, 걸어서 넘는 구덩이 둘, 계단 하나)
export const LEVEL_1: JungleLevel = {
  length: 2500,
  start: 60,
  finish: 2400,
  checkpoints: [1300],
  ground: [
    { x: 0, width: 700, top: 215 },
    { x: 770, width: 530, top: 215 },
    { x: 1300, width: 350, top: 182 },
    { x: 1650, width: 300, top: 215 },
    { x: 2030, width: 470, top: 215 },
  ],
  platforms: [
    { x: 400, y: 152, width: 80 },
    { x: 1090, y: 145, width: 70 },
  ],
  enemies: [
    { kind: 'mole', x: 520, minX: 420, maxX: 690 },
    { kind: 'mole', x: 1000, minX: 860, maxX: 1290 },
    { kind: 'frog', x: 1500 },
    { kind: 'mole', x: 1800, minX: 1660, maxX: 1940 },
    { kind: 'frog', x: 2220 },
  ],
  coconuts: [],
  fruits: [
    ...fruitRow(412, 132, 3),
    ...fruitArc(690, 192, 4, 90, 60),
    ...fruitRow(1098, 125, 3),
    ...fruitRow(1400, 162, 4),
    ...fruitArc(1940, 192, 4, 100, 60),
    ...fruitRow(2100, 195, 5),
  ],
};
