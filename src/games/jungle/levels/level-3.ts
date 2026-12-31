import { fruitBunch, fruitRow, road, roomGround, type JungleLevel } from '../level';

// 3스테이지 "대나무 대포 계곡" (2026-12-31 정글 맵 개편): 오르막 턱(캥거루로 높은 길), 대포 계곡, 깊은 숲의 저절로 가는 줄.
// 줄에 매달리면 오른쪽으로 가니, 오르내려 말벌을 피하고 줄 끝에서 다음 줄로 뛴다.
// 비밀의 방: 도는 대포에서 비스듬히 위로 쏘면 닿는 절벽 동굴
export const LEVEL_3: JungleLevel = {
  length: 3960,
  start: 60,
  finish: 3790,
  scene: 'forest',
  ceiling: -330,
  checkpoints: [1010, 2100, 3190],
  ground: [
    ...road(0, 215, [
      { flat: 260 },
      { step: 170 },
      { flat: 220 },
      { step: 122 },
      { flat: 240 },
      { step: 74 },
      { flat: 180 },
      { slope: 160, to: 150 },
      { slope: 130, to: 215 },
      { flat: 60 },
      { gap: 800 },
      // 2050
      { flat: 270 },
      // 줄 구간 2320~3170
      { gap: 850, to: 200 },
      { flat: 220 },
      { slope: 140, to: 160 },
      { slope: 140, to: 210 },
      { flat: 290 },
    ]),
    ...roomGround(4300),
  ],
  platforms: [
    // 캥거루로 오르는 높은 길
    { x: 560, y: -60, width: 330, look: 'earth' },
    // 절벽 동굴
    { x: 1590, y: -90, width: 190, look: 'earth' },
    { x: 3420, y: 92, width: 74, look: 'palm' },
    { x: 4400, y: 150, width: 130 },
  ],
  enemies: [
    { kind: 'beetle', x: 400, minX: 280, maxX: 470 },
    { kind: 'beetle', x: 600, minX: 520, maxX: 710 },
    { kind: 'mole', x: 830, minX: 740, maxX: 890 },
    { kind: 'frog', x: 760, y: -60 },
    { kind: 'wasp', x: 1130, y: 120, axis: 'vertical' },
    { kind: 'beetle', x: 2200, minX: 2150, maxX: 2290 },
    // 줄에서 피하는 말벌: 위, 아래, 위아래로
    { kind: 'wasp', x: 2470, y: 104, axis: 'horizontal' },
    { kind: 'wasp', x: 2590, y: 6, axis: 'horizontal' },
    { kind: 'wasp', x: 2850, y: 70, axis: 'vertical' },
    { kind: 'mole', x: 3300, minX: 3230, maxX: 3380 },
    { kind: 'beetle', x: 3540, minX: 3400, maxX: 3660 },
    { kind: 'frog', x: 3720 },
  ],
  coconuts: [{ x: 300 }, { x: 760 }, { x: 2130 }, { x: 3250 }],
  boxes: [
    { kind: 'partner', x: 180 },
    { kind: 'kangaroo', x: 440 },
    { kind: 'partner', x: 1040 },
    { kind: 'partner', x: 2120 },
    { kind: 'partner', x: 3210 },
  ],
  // 계곡(1250~2050): 자동 → 도는 대포 → 자동. 위로 쏘면 절벽 동굴, 거기서 자동 대포로 건너편
  cannons: [
    { kind: 'auto', x: 1220, y: 190, angle: -14.5 },
    { kind: 'rotate', x: 1490, y: 120, angle: 0, speed: 80 },
    { kind: 'auto', x: 1760, y: 150, angle: -25 },
    { kind: 'auto', x: 1800, y: -112, angle: 12 },
  ],
  vines: [],
  climbs: [
    { kind: 'rope', x: 2385, top: -60, bottom: 135, toX: 2670, speed: 78 },
    { kind: 'rope', x: 2780, top: -60, bottom: 135, toX: 3040, speed: 84 },
  ],
  doors: [{ x: 1690, y: -90, room: 0, look: 'cave' }],
  bonusRooms: [{ x: 4300, seconds: 12 }],
  letters: [
    { x: 700, y: -112 },
    { x: 1625, y: 135 },
    { x: 2725, y: 40 },
    { x: 3457, y: 36 },
  ],
  statues: [
    // 높은 길 끝, 야자수 위, 절벽 동굴
    { kind: 'kangaroo', x: 860, y: -60 },
    { kind: 'boar', x: 3457, y: 92 },
    { kind: 'kangaroo', x: 4590, y: 215 },
  ],
  balloons: [
    { kind: 'red', x: 1625, y: 95 },
    { kind: 'blue', x: 4465, y: 100 },
  ],
  fruits: [
    ...fruitRow(310, 150, 4),
    ...fruitRow(540, 102, 4),
    ...fruitRow(590, -80, 6),
    ...fruitRow(1000, 92, 3),
    { x: 1301, y: 169 },
    { x: 1355, y: 155 },
    { x: 1409, y: 141 },
    { x: 1571, y: 129 },
    { x: 1679, y: 141 },
    ...fruitRow(1620, -125, 3),
    ...fruitRow(2080, 195, 4),
    // 줄이 가는 길: 말벌이 없는 높이를 알려 준다
    ...fruitRow(2430, 20, 4),
    ...fruitRow(2550, 92, 4),
    ...fruitRow(2715, 10, 2),
    ...fruitRow(2920, 60, 5),
    fruitBunch(3110, 90),
    ...fruitRow(3700, 190, 3),
    ...fruitRow(4380, 195, 7, 26),
    ...fruitRow(4415, 130, 2, 100),
  ],
};
