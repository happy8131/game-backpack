import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 14스테이지 "폭포 꼭대기 길" (19-3c3): 통나무 강, 폭포 낭떠러지를 자동 대포 둘로 건너고, 물기둥 디딤돌로 마지막 강을 건넌다.
// 공작새(2027-01-01)를 타면 대포를 지나쳐 톡톡 날아 건너며 하늘의 물결 과일 길을 먹는다
export const LEVEL_14: JungleLevel = {
  theme: 'waterfall',
  pace: 1.15,
  length: 3800,
  start: 60,
  finish: 3700,
  checkpoints: [1300, 2300],
  ground: [
    { x: 0, width: 800, top: 215 },
    { x: 1200, width: 600, top: 215 },
    { x: 2200, width: 600, top: 215 },
    { x: 3150, width: 650, top: 215 },
  ],
  platforms: [
    { x: 450, y: 150, width: 70 },
    { x: 2450, y: 150, width: 80 },
  ],
  logs: [
    { x: 750, from: 750, to: 1250, speed: 66, width: 74 },
    { x: 916, from: 750, to: 1250, speed: 66, width: 74 },
    { x: 1083, from: 750, to: 1250, speed: 66, width: 74 },
  ],
  spouts: [
    { x: 2880, top: 205, phase: 0 },
    { x: 2975, top: 205, phase: -0.6 },
    { x: 3070, top: 205, phase: -1.2 },
  ],
  // 낭떠러지(1800~2200): 땅 끝 자동 대포 → 공중 자동 대포 → 건너편
  cannons: [
    { kind: 'auto', x: 1775, y: 190, angle: -14.5 },
    { kind: 'auto', x: 2045, y: 120, angle: -20 },
  ],
  enemies: [
    { kind: 'turtle', x: 520, minX: 350, maxX: 690 },
    { kind: 'turtle', x: 1400, minX: 1250, maxX: 1550 },
    { kind: 'wasp', x: 1650, y: 170 },
    { kind: 'turtle', x: 2550, minX: 2350, maxX: 2780 },
    { kind: 'parrot', x: 2600, y: 148, minX: 2400, maxX: 2780 },
    { kind: 'turtle', x: 3400, minX: 3260, maxX: 3550 },
    { kind: 'mole', x: 3600, minX: 3560, maxX: 3680 },
    { kind: 'frog', x: 3300 },
  ],
  coconuts: [{ x: 1250 }],
  boxes: [
    { kind: 'partner', x: 150 },
    // 🦚 낭떠러지 앞과 마지막 강 앞
    { kind: 'peacock', x: 1350 },
    { kind: 'peacock', x: 2390 },
    { kind: 'partner', x: 2330 },
  ],
  vines: [],
  letters: [
    { x: 485, y: 118 },
    { x: 1000, y: 160 },
    { x: 1910, y: 150 },
    { x: 2975, y: 160 },
  ],
  balloons: [{ kind: 'red', x: 2490, y: 110 }],
  fruits: [
    // 공작새로 날며 먹는 물결 과일 길
    ...fruitArc(1820, 95, 4, 120, 30),
    ...fruitArc(1980, 65, 4, 120, -30),
    ...fruitArc(2820, 110, 4, 130, 35),
    ...fruitArc(2990, 75, 4, 130, -35),
    ...fruitRow(120, 195, 4),
    ...fruitRow(460, 130, 3),
    ...fruitRow(790, 185, 8, 50),
    ...fruitRow(1250, 195, 5),
    ...fruitArc(1830, 150, 5, 330, 40),
    ...fruitRow(2240, 195, 4),
    ...fruitRow(2460, 130, 3),
    fruitBunch(2850, 160),
    ...fruitRow(3250, 195, 6),
  ],
};
