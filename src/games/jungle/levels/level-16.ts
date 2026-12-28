import { fruitArc, fruitRow, type JungleLevel } from '../level';

// 16스테이지 "눈길 오르막" (19-3c4, 눈 덮인 산 첫 코스): 처음 만나는 미끄러운 얼음(700~1100, 1700~2200).
// 얼음 끝 구덩이 앞에서 미리 손을 떼야 멈춘다. 위아래로 오가는 가시 덩굴 공(1450)은 올라갔을 때 지나간다 (무적)
export const LEVEL_16: JungleLevel = {
  theme: 'snow',
  pace: 1.2,
  length: 3300,
  start: 60,
  finish: 3200,
  checkpoints: [1200],
  ground: [
    { x: 0, width: 700, top: 215 },
    { x: 700, width: 400, top: 215, ice: true },
    { x: 1180, width: 520, top: 200 },
    { x: 1700, width: 500, top: 200, ice: true },
    { x: 2270, width: 1030, top: 215 },
  ],
  platforms: [
    { x: 420, y: 150, width: 70 },
    { x: 2620, y: 150, width: 80 },
  ],
  thorns: [{ kind: 'path', x: 1450, y: 110, toX: 1450, toY: 182, speed: 60 }],
  enemies: [
    { kind: 'mole', x: 500, minX: 300, maxX: 650 },
    { kind: 'frog', x: 1300 },
    { kind: 'wasp', x: 1950, y: 150 },
    { kind: 'mole', x: 2500, minX: 2350, maxX: 2700 },
    { kind: 'frog', x: 2900 },
    { kind: 'wasp', x: 960, y: 155 },
    { kind: 'beetle', x: 1600, minX: 1530, maxX: 1680 },
    { kind: 'beetle', x: 2750, minX: 2700, maxX: 2850 },
  ],
  coconuts: [{ x: 2400 }],
  boxes: [
    { kind: 'partner', x: 150 },
  ],
  cannons: [],
  vines: [],
  letters: [
    { x: 455, y: 118 },
    { x: 1140, y: 150 },
    { x: 1450, y: 70 },
    { x: 2660, y: 118 },
  ],
  balloons: [{ kind: 'red', x: 2235, y: 120 }],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(430, 130, 3),
    ...fruitRow(740, 195, 6, 50),
    ...fruitArc(1100, 170, 4, 80, 40),
    ...fruitRow(1210, 180, 4),
    ...fruitRow(1740, 180, 8, 55),
    ...fruitArc(2200, 160, 4, 70, 40),
    ...fruitRow(2630, 130, 3),
    ...fruitRow(2800, 195, 6),
  ],
};
