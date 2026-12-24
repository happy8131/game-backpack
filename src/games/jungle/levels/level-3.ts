import { fruitRow, type JungleLevel } from '../level';

// 3스테이지: 말벌(밟기·구르기로는 다침, 코코넛으로 잡거나 피하기)과 투구 딱정벌레, 결승 직전 함정
export const LEVEL_3: JungleLevel = {
  length: 3000,
  start: 60,
  finish: 2850,
  checkpoints: [1000, 2100],
  ground: [
    { x: 0, width: 600, top: 215 },
    { x: 600, width: 300, top: 185 },
    { x: 1000, width: 700, top: 215 },
    { x: 1700, width: 300, top: 177 },
    { x: 2090, width: 610, top: 215 },
    { x: 2770, width: 230, top: 215 },
  ],
  platforms: [
    { x: 925, y: 170, width: 44 },
    { x: 2020, y: 150, width: 50 },
    { x: 1260, y: 150, width: 80 },
  ],
  enemies: [
    { kind: 'beetle', x: 380, minX: 300, maxX: 590 },
    { kind: 'wasp', x: 820, y: 140, axis: 'vertical' },
    { kind: 'beetle', x: 1200, minX: 1080, maxX: 1380 },
    { kind: 'beetle', x: 1460, minX: 1390, maxX: 1690 },
    { kind: 'wasp', x: 1590, y: 178, axis: 'horizontal' },
    { kind: 'frog', x: 1860 },
    { kind: 'mole', x: 2300, minX: 2200, maxX: 2450 },
    { kind: 'wasp', x: 2560, y: 168, axis: 'vertical' },
    { kind: 'frog', x: 2800 },
  ],
  coconuts: [{ x: 680 }, { x: 1110 }, { x: 2380 }],
  fruits: [
    ...fruitRow(200, 195, 4),
    ...fruitRow(640, 165, 3),
    ...fruitRow(930, 150, 2),
    ...fruitRow(1270, 130, 4),
    ...fruitRow(1740, 157, 5),
    ...fruitRow(2030, 130, 2),
    ...fruitRow(2150, 195, 5),
    ...fruitRow(2620, 150, 3),
  ],
};
