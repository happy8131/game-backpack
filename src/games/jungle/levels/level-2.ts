import { fruitArc, fruitRow, type JungleLevel } from '../level';

// 2스테이지: 구르기(줄줄이 잡기), 구르다 뛰어 넓은 구덩이 넘기, 코코넛 집어 던지기 (투구 딱정벌레)
export const LEVEL_2: JungleLevel = {
  length: 2800,
  start: 60,
  finish: 2650,
  checkpoints: [1500],
  ground: [
    { x: 0, width: 800, top: 215 },
    { x: 920, width: 580, top: 215 },
    { x: 1500, width: 300, top: 215 },
    { x: 1880, width: 920, top: 215 },
  ],
  platforms: [
    { x: 1550, y: 150, width: 90 },
    { x: 2400, y: 150, width: 80 },
  ],
  enemies: [
    { kind: 'mole', x: 330, minX: 260, maxX: 560 },
    { kind: 'mole', x: 390, minX: 260, maxX: 560 },
    { kind: 'mole', x: 450, minX: 260, maxX: 560 },
    { kind: 'mole', x: 1200, minX: 1100, maxX: 1300 },
    { kind: 'beetle', x: 1380, minX: 1310, maxX: 1490 },
    { kind: 'frog', x: 1620 },
    { kind: 'frog', x: 1720 },
    { kind: 'mole', x: 2150, minX: 2080, maxX: 2360 },
    { kind: 'mole', x: 2210, minX: 2080, maxX: 2360 },
    { kind: 'beetle', x: 2270, minX: 2080, maxX: 2360 },
  ],
  coconuts: [{ x: 1010 }, { x: 1960 }],
  fruits: [
    ...fruitRow(300, 195, 6),
    ...fruitArc(790, 190, 5, 140, 70),
    ...fruitRow(1060, 195, 4),
    ...fruitRow(1562, 130, 4),
    ...fruitArc(1795, 192, 4, 90, 60),
    ...fruitRow(2410, 130, 3),
    ...fruitRow(2500, 195, 5),
  ],
};
