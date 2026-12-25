import { fruitBunch, fruitRow, type JungleLevel } from '../level';

// 9스테이지 "깜깜한 굴" (19-3c2, 어두운 판): 주인공 둘레만 밝다. 반딧불 상자를 밟아 깨면 반딧불 친구가 따라와 넓게 비추고
// 한 번 대신 맞아 준다. 박쥐·천산갑이 어둠 속에서 나온다
export const LEVEL_9: JungleLevel = {
  theme: 'cave',
  dark: true,
  length: 3400,
  start: 60,
  finish: 3300,
  checkpoints: [1200, 2300],
  ground: [
    { x: 0, width: 650, top: 215 },
    { x: 730, width: 400, top: 215 },
    { x: 1130, width: 300, top: 185 },
    { x: 1500, width: 600, top: 215 },
    { x: 2180, width: 520, top: 215 },
    { x: 2780, width: 620, top: 215 },
  ],
  platforms: [
    { x: 420, y: 150, width: 70 },
    { x: 1700, y: 150, width: 80 },
    { x: 2950, y: 150, width: 70 },
  ],
  enemies: [
    { kind: 'mole', x: 450, minX: 300, maxX: 630 },
    { kind: 'bat', x: 900, y: 70, minX: 760, maxX: 1110 },
    { kind: 'pangolin', x: 1280, minX: 1150, maxX: 1360 },
    { kind: 'bat', x: 1650, y: 70, minX: 1520, maxX: 1800 },
    { kind: 'beetle', x: 1950, minX: 1850, maxX: 2080 },
    { kind: 'pangolin', x: 2500, minX: 2300, maxX: 2680 },
    { kind: 'bat', x: 3050, y: 70, minX: 2900, maxX: 3200 },
  ],
  coconuts: [{ x: 1550 }],
  boxes: [
    { kind: 'firefly', x: 220 },
    { kind: 'partner', x: 150 },
    { kind: 'firefly', x: 1260 },
    { kind: 'partner', x: 1230 },
    { kind: 'firefly', x: 2380 },
    { kind: 'partner', x: 2330 },
  ],
  cannons: [],
  vines: [],
  letters: [
    { x: 455, y: 118 },
    { x: 1740, y: 118 },
    { x: 2440, y: 140 },
    { x: 2985, y: 118 },
  ],
  balloons: [{ kind: 'red', x: 1740, y: 90 }],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(430, 130, 3),
    ...fruitRow(770, 195, 6),
    ...fruitRow(1160, 165, 5),
    ...fruitRow(1540, 195, 5),
    ...fruitRow(1710, 130, 3),
    fruitBunch(2150, 150),
    ...fruitRow(2220, 195, 6),
    ...fruitRow(2820, 195, 5),
    ...fruitRow(2960, 130, 3),
  ],
};
