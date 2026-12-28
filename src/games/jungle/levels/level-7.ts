import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 7스테이지 "천산갑 굴" (19-3c2): 가까이 가면 몸을 말고 굴러오는 천산갑 (말았을 때는 밟아도 튕기기만, 뛰어넘거나 코코넛으로).
// 깨지는 벽(1900) 뒤에 보너스 방, 끝 무렵 바위를 타고 천산갑 무리를 쓸어 간다
export const LEVEL_7: JungleLevel = {
  theme: 'cave',
  pace: 1.1,
  length: 3500,
  start: 60,
  finish: 3400,
  checkpoints: [1250, 2350],
  ground: [
    { x: 0, width: 800, top: 215 },
    { x: 880, width: 560, top: 215 },
    { x: 1440, width: 300, top: 190 },
    { x: 1740, width: 700, top: 215 },
    { x: 2520, width: 620, top: 215 },
    { x: 3140, width: 360, top: 180 },
    // 보너스 방 (3800~4140)
    { x: 3770, width: 30, top: 0 },
    { x: 3800, width: 340, top: 215 },
    { x: 4140, width: 30, top: 0 },
  ],
  platforms: [
    { x: 560, y: 150, width: 80 },
    { x: 1560, y: 130, width: 70 },
    { x: 3860, y: 160, width: 70 },
    { x: 4000, y: 130, width: 70 },
  ],
  enemies: [
    { kind: 'pangolin', x: 600, minX: 380, maxX: 780 },
    { kind: 'bat', x: 1000, y: 70, minX: 900, maxX: 1200 },
    { kind: 'pangolin', x: 1300, minX: 1050, maxX: 1420 },
    { kind: 'mole', x: 1600, minX: 1470, maxX: 1720 },
    { kind: 'pangolin', x: 2200, minX: 2000, maxX: 2420 },
    // 바위로 쓸어 갈 무리
    { kind: 'pangolin', x: 2850, minX: 2750, maxX: 3000 },
    { kind: 'beetle', x: 2950, minX: 2850, maxX: 3100 },
    { kind: 'bat', x: 3300, y: 60, minX: 3160, maxX: 3420 },
    { kind: 'mole', x: 1000, minX: 900, maxX: 1130 },
    { kind: 'bat', x: 2100, y: 70, minX: 1980, maxX: 2300 },
  ],
  coconuts: [{ x: 300 }, { x: 1800 }],
  boxes: [
    { kind: 'partner', x: 150 },
    { kind: 'partner', x: 1280 },
    { kind: 'partner', x: 2380 },
  ],
  cannons: [],
  vines: [],
  boulders: [{ x: 2600 }],
  walls: [{ x: 1900, height: 44, bonus: 0 }],
  bonusRooms: [{ x: 3800, seconds: 10 }],
  letters: [
    { x: 600, y: 118 },
    { x: 1595, y: 98 },
    { x: 2300, y: 130 },
    { x: 4035, y: 95 },
  ],
  balloons: [
    { kind: 'red', x: 1595, y: 70 },
    { kind: 'green', x: 4100, y: 120 },
  ],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(570, 130, 3),
    ...fruitArc(790, 160, 4, 100, 40),
    ...fruitRow(920, 195, 5),
    ...fruitRow(1470, 170, 5),
    ...fruitRow(1780, 195, 4),
    ...fruitArc(2660, 150, 7, 420, 40),
    fruitBunch(3200, 140),
    ...fruitRow(3260, 160, 5),
    // 보너스 방
    ...fruitRow(3830, 195, 6),
    ...fruitRow(3872, 140, 3),
    ...fruitRow(4012, 110, 3),
  ],
};
