import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 19스테이지 "눈사태 고개" (19-3c4): 지나가면 언덕 위에서 큰 눈덩이가 커지며 굴러온다 (뛰어넘거나 코코넛·멧돼지로 부순다).
// 얼음 구간, 낭떠러지(2400~2800)는 자동 대포 둘로 건넌다. 멧돼지 상자(1650)
export const LEVEL_19: JungleLevel = {
  theme: 'snow',
  pace: 1.2,
  length: 3500,
  start: 60,
  finish: 3400,
  checkpoints: [1600],
  ground: [
    { x: 0, width: 900, top: 215 },
    { x: 900, width: 600, top: 215, ice: true },
    { x: 1580, width: 820, top: 215 },
    { x: 2800, width: 700, top: 215 },
  ],
  platforms: [
    { x: 500, y: 150, width: 70 },
    { x: 1950, y: 150, width: 80 },
  ],
  snowballs: [
    { x: 880, trigger: 420 },
    { x: 1460, trigger: 1000 },
    { x: 2380, trigger: 1900 },
    { x: 3350, trigger: 2950 },
  ],
  cannons: [
    { kind: 'auto', x: 2375, y: 190, angle: -14.5 },
    { kind: 'auto', x: 2645, y: 120, angle: -20 },
  ],
  enemies: [
    { kind: 'frog', x: 650 },
    { kind: 'mole', x: 1200, minX: 1000, maxX: 1400 },
    { kind: 'beetle', x: 2100, minX: 1900, maxX: 2300 },
    { kind: 'wasp', x: 2525, y: 160 },
    { kind: 'mole', x: 3100, minX: 2950, maxX: 3250 },
    { kind: 'beetle', x: 1350, minX: 1250, maxX: 1450 },
    { kind: 'wasp', x: 2250, y: 160 },
    { kind: 'frog', x: 3300 },
  ],
  coconuts: [{ x: 300 }, { x: 1700 }],
  boxes: [
    { kind: 'partner', x: 150 },
    { kind: 'boar', x: 1650 },
  ],
  vines: [],
  letters: [
    { x: 535, y: 118 },
    { x: 1200, y: 150 },
    { x: 2510, y: 150 },
    { x: 3200, y: 160 },
  ],
  balloons: [{ kind: 'red', x: 1990, y: 110 }],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(510, 130, 3),
    ...fruitRow(940, 195, 8, 60),
    ...fruitArc(1500, 170, 3, 60, 30),
    ...fruitRow(1960, 130, 3),
    ...fruitArc(2430, 150, 5, 330, 40),
    fruitBunch(2380, 180),
    ...fruitRow(2900, 195, 7),
  ],
};
