import { fruitArc, fruitBunch, fruitRow, road, type JungleLevel } from '../level';

// 5스테이지 "두더지 대장의 굴" (19-3c1, 2027-01-01 맵 개편): 비탈과 턱을 따라 굴로 내려가 대장 간판을 지나면 싸움터(990~1550).
// 들어서면 뒤쪽 문이 닫힌다. 대장이 웃을 때 5번 밟으면 앞쪽 문이 열리고, 과일 더미가 있는 보물 방을 지나 결승
export const LEVEL_5: JungleLevel = {
  length: 1960,
  scene: 'lair',
  start: 60,
  finish: 1880,
  ceiling: -180,
  checkpoints: [925],
  ground: road(0, 35, [
    { flat: 230 },
    { slope: 150, to: 85 },
    { flat: 120 },
    // 500 턱
    { step: 125 },
    { flat: 150 },
    { slope: 150, to: 215 },
    // 800 굴 바닥
    { flat: 1160 },
  ]),
  platforms: [
    // 돌진을 피하는 돌 발판
    { x: 1090, y: 128, width: 82, look: 'ledge' },
    { x: 1378, y: 128, width: 82, look: 'ledge' },
  ],
  enemies: [
    { kind: 'mole', x: 320, minX: 180, maxX: 470 },
    { kind: 'mole', x: 580, minX: 520, maxX: 640 },
    { kind: 'mole', x: 840, minX: 810, maxX: 862 },
  ],
  coconuts: [],
  boxes: [{ kind: 'partner', x: 893 }],
  cannons: [],
  vines: [],
  walls: [
    { x: 958, width: 30, height: 200, gate: true, enter: true },
    { x: 1550, width: 30, height: 200, gate: true },
  ],
  boss: { kind: 'mole', minX: 990, maxX: 1550 },
  stalactites: [1040, 1110, 1185, 1255, 1345, 1424, 1495],
  props: [
    { kind: 'sign', x: 896, y: 121 },
    { kind: 'pile', x: 1720, y: 217 },
  ],
  balloons: [],
  fruits: [
    ...fruitArc(240, 10, 5, 140, -20),
    ...fruitRow(400, 64, 3),
    ...fruitArc(660, 95, 5, 140, -25),
    // 보물 방: 더미 위의 과일 송이
    fruitBunch(1690, 175),
    fruitBunch(1722, 152),
    fruitBunch(1754, 175),
    ...fruitRow(1800, 195, 3),
  ],
};
