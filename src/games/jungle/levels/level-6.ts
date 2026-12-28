import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 6스테이지 "박쥐 동굴 입구" (19-3c2, 동굴 월드 첫 코스): 천장에서 덮쳐 오는 박쥐, 처음 나오는 굴러가는 바위.
// 바위(1300)에 올라타면 같이 굴러가며 적을 잡고, 높은 턱(1980)에 부딪혀 부서진다
export const LEVEL_6: JungleLevel = {
  theme: 'cave',
  pace: 1.1,
  length: 3300,
  start: 60,
  finish: 3200,
  checkpoints: [1150, 2250],
  ground: [
    { x: 0, width: 700, top: 215 },
    { x: 700, width: 220, top: 190 },
    { x: 1000, width: 980, top: 215 },
    { x: 1980, width: 420, top: 175 },
    { x: 2500, width: 800, top: 215 },
  ],
  platforms: [
    { x: 460, y: 150, width: 70 },
    { x: 2620, y: 150, width: 80 },
  ],
  enemies: [
    { kind: 'mole', x: 380, minX: 250, maxX: 640 },
    { kind: 'bat', x: 560, y: 70, minX: 400, maxX: 700 },
    { kind: 'bat', x: 860, y: 70, minX: 720, maxX: 920 },
    // 바위로 쓸어 갈 적들
    { kind: 'beetle', x: 1550, minX: 1450, maxX: 1700 },
    { kind: 'mole', x: 1750, minX: 1650, maxX: 1900 },
    { kind: 'beetle', x: 1850, minX: 1750, maxX: 1950 },
    { kind: 'bat', x: 2200, y: 60, minX: 2000, maxX: 2390 },
    { kind: 'frog', x: 2700 },
    { kind: 'bat', x: 2950, y: 70, minX: 2800, maxX: 3100 },
    { kind: 'frog', x: 830 },
    { kind: 'mole', x: 2600, minX: 2520, maxX: 2680 },
    { kind: 'beetle', x: 3100, minX: 3020, maxX: 3180 },
  ],
  coconuts: [{ x: 1120 }],
  boxes: [
    { kind: 'partner', x: 150 },
    { kind: 'partner', x: 1180 },
    { kind: 'partner', x: 2280 },
  ],
  cannons: [],
  vines: [],
  boulders: [{ x: 1300 }],
  letters: [
    { x: 495, y: 118 },
    { x: 1420, y: 120 },
    { x: 2190, y: 120 },
    { x: 2660, y: 118 },
  ],
  balloons: [{ kind: 'red', x: 2190, y: 95 }],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(470, 130, 3),
    ...fruitRow(730, 170, 5),
    ...fruitRow(1040, 195, 4),
    ...fruitArc(1360, 150, 8, 560, 40),
    fruitBunch(1960, 140),
    ...fruitRow(2020, 155, 5),
    ...fruitRow(2540, 195, 4),
    ...fruitRow(2630, 130, 3),
    ...fruitRow(2860, 195, 6),
  ],
};
