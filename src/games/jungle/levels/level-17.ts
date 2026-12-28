import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 17스테이지 "얼음 호수" (19-3c4): 긴 얼음판 사이사이 구덩이. 미끄러짐을 다스리며 건넌다.
// 얼음 위 하늘에 좌우로 오가는 가시 공(뛰면 닿는다). 깨지는 벽(1700) 뒤에 보너스 방
export const LEVEL_17: JungleLevel = {
  theme: 'snow',
  pace: 1.2,
  length: 3400,
  start: 60,
  finish: 3300,
  checkpoints: [1580],
  ground: [
    { x: 0, width: 500, top: 215 },
    { x: 500, width: 500, top: 215, ice: true },
    { x: 1080, width: 420, top: 215, ice: true },
    { x: 1580, width: 320, top: 215 },
    { x: 1900, width: 600, top: 215, ice: true },
    { x: 2580, width: 820, top: 215 },
    // 보너스 방 (3700~4040)
    { x: 3670, width: 30, top: 0 },
    { x: 3700, width: 340, top: 215, ice: true },
    { x: 4040, width: 30, top: 0 },
  ],
  platforms: [
    { x: 1240, y: 150, width: 70 },
    { x: 3760, y: 160, width: 70 },
    { x: 3900, y: 130, width: 70 },
  ],
  thorns: [
    { kind: 'path', x: 650, y: 120, toX: 900, toY: 120, speed: 90 },
    { kind: 'path', x: 2050, y: 125, toX: 2400, toY: 125, speed: 110 },
    { kind: 'path', x: 1120, y: 115, toX: 1460, toY: 115, speed: 100 },
  ],
  // 마지막 평지에서 굴러오는 큰 눈덩이
  snowballs: [{ x: 3180, trigger: 2720 }],
  enemies: [
    { kind: 'mole', x: 300, minX: 200, maxX: 460 },
    { kind: 'frog', x: 1300 },
    { kind: 'beetle', x: 1750, minX: 1600, maxX: 1850 },
    { kind: 'wasp', x: 2200, y: 175, axis: 'horizontal' },
    { kind: 'mole', x: 2850, minX: 2650, maxX: 3050 },
    { kind: 'frog', x: 3150 },
    { kind: 'mole', x: 2350, minX: 2250, maxX: 2460 },
    { kind: 'beetle', x: 3230, minX: 3190, maxX: 3290 },
  ],
  coconuts: [{ x: 1620 }],
  boxes: [
    { kind: 'partner', x: 150 },
  ],
  cannons: [],
  vines: [],
  walls: [{ x: 1700, height: 44, bonus: 0 }],
  bonusRooms: [{ x: 3700, seconds: 10 }],
  letters: [
    { x: 1040, y: 160 },
    { x: 1275, y: 118 },
    { x: 2540, y: 160 },
    { x: 3935, y: 95 },
  ],
  balloons: [
    { kind: 'red', x: 1275, y: 85 },
    { kind: 'blue', x: 4000, y: 120 },
  ],
  fruits: [
    ...fruitRow(120, 195, 5),
    ...fruitRow(540, 195, 8, 55),
    ...fruitArc(990, 170, 4, 90, 40),
    ...fruitRow(1250, 130, 3),
    ...fruitRow(1120, 195, 5, 60),
    ...fruitRow(1940, 195, 9, 60),
    fruitBunch(2545, 150),
    ...fruitRow(2700, 195, 6),
    // 보너스 방
    ...fruitRow(3730, 195, 6),
    ...fruitRow(3772, 140, 3),
    ...fruitRow(3912, 110, 3),
  ],
};
