import { fruitArc, fruitRow, type JungleLevel } from '../level';

// 18스테이지 "가시 덩굴 비탈" (19-3c4): 계단 비탈 위에서 가시 덩굴 공이 몇 초마다 굴러 내려온다(뛰어넘기, 무적).
// 낭떠러지는 덩굴 줄타기로 건너고, 오가는 가시 공 사이를 지나 마지막 평지에서도 굴러오는 공을 넘는다
export const LEVEL_18: JungleLevel = {
  theme: 'snow',
  pace: 1.2,
  length: 3400,
  start: 60,
  finish: 3300,
  checkpoints: [1250],
  ground: [
    { x: 0, width: 600, top: 215 },
    { x: 600, width: 300, top: 190 },
    { x: 900, width: 300, top: 165 },
    { x: 1200, width: 400, top: 140 },
    { x: 1900, width: 600, top: 165 },
    { x: 2500, width: 900, top: 215 },
  ],
  platforms: [{ x: 300, y: 150, width: 70 }],
  vines: [
    { x: 1680, y: 30, length: 90 },
    { x: 1810, y: 30, length: 90, phase: Math.PI },
  ],
  thorns: [
    { kind: 'roll', x: 1560, interval: 2.8, speed: 135 },
    { kind: 'path', x: 2150, y: 70, toX: 2150, toY: 147, speed: 70 },
    { kind: 'path', x: 2350, y: 147, toX: 2350, toY: 70, speed: 70 },
    { kind: 'roll', x: 3250, interval: 3, speed: 155 },
  ],
  enemies: [
    { kind: 'mole', x: 400, minX: 250, maxX: 580 },
    { kind: 'frog', x: 1000 },
    { kind: 'wasp', x: 1745, y: 150 },
    { kind: 'mole', x: 2700, minX: 2600, maxX: 2900 },
    { kind: 'frog', x: 760 },
    { kind: 'beetle', x: 3050, minX: 2950, maxX: 3150 },
  ],
  coconuts: [{ x: 2000 }],
  boxes: [
    { kind: 'partner', x: 150 },
  ],
  cannons: [],
  letters: [
    { x: 335, y: 118 },
    { x: 1745, y: 60 },
    { x: 2250, y: 120 },
    { x: 3000, y: 160 },
  ],
  balloons: [{ kind: 'red', x: 1745, y: 30 }],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(310, 130, 3),
    ...fruitRow(640, 170, 4, 50),
    ...fruitRow(940, 145, 4, 50),
    ...fruitRow(1240, 120, 5, 60),
    ...fruitArc(1640, 110, 5, 220, 30),
    ...fruitRow(1950, 145, 4),
    ...fruitRow(2550, 195, 5),
    ...fruitRow(2950, 195, 8, 35),
  ],
};
