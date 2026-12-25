import { fruitBunch, fruitRow, type JungleLevel } from '../level';

// 3스테이지: 말벌(밟기·구르기로는 다침, 코코넛으로 잡거나 피하기)과 투구 딱정벌레, 결승 직전 함정
// 19-3b: 캥거루 타고 딱정벌레 밟기, 큰 낭떠러지를 대나무 대포로 건너기 (자동 → 도는 대포 → 자동), 시작·깃발마다 짝 상자
export const LEVEL_3: JungleLevel = {
  length: 3800,
  start: 60,
  finish: 3650,
  checkpoints: [1000, 1750, 2780],
  ground: [
    { x: 0, width: 600, top: 215 },
    { x: 600, width: 300, top: 185 },
    { x: 1000, width: 900, top: 215 },
    { x: 2700, width: 800, top: 215 },
    { x: 3570, width: 230, top: 215 },
  ],
  platforms: [
    { x: 925, y: 170, width: 44 },
    { x: 1260, y: 150, width: 80 },
  ],
  enemies: [
    { kind: 'beetle', x: 380, minX: 300, maxX: 590 },
    { kind: 'wasp', x: 820, y: 140, axis: 'vertical' },
    { kind: 'beetle', x: 1250, minX: 1150, maxX: 1450 },
    { kind: 'beetle', x: 1500, minX: 1460, maxX: 1640 },
    { kind: 'wasp', x: 1690, y: 175, axis: 'horizontal' },
    { kind: 'frog', x: 2950 },
    { kind: 'mole', x: 3150, minX: 3050, maxX: 3300 },
    { kind: 'wasp', x: 3380, y: 168, axis: 'vertical' },
    { kind: 'frog', x: 3610 },
  ],
  coconuts: [{ x: 680 }, { x: 1150 }, { x: 3250 }],
  boxes: [
    { kind: 'partner', x: 200 },
    { kind: 'partner', x: 1030 },
    { kind: 'kangaroo', x: 1100 },
    { kind: 'partner', x: 1790 },
    { kind: 'partner', x: 3000 },
  ],
  // 낭떠러지(1900~2700): 땅 끝 자동 대포가 도는 대포로, 도는 대포에서 알맞을 때 쏘면 마지막 자동 대포로, 거기서 건너편 땅으로
  cannons: [
    { kind: 'auto', x: 1870, y: 190, angle: -14.5 },
    { kind: 'rotate', x: 2140, y: 120, angle: 0, speed: 100 },
    { kind: 'auto', x: 2410, y: 150, angle: -25 },
  ],
  vines: [],
  // "정글모험" 글자 조각 4개 (19-3c1)
  letters: [
    { x: 640, y: 120 },
    { x: 1300, y: 70 },
    { x: 2300, y: 136 },
    { x: 3380, y: 100 },
  ],
  // 빨강 풍선: 도는 대포를 똑바로(오른쪽) 쏘았을 때 날아가는 길 위
  balloons: [{ kind: 'red', x: 2275, y: 120 }],
  fruits: [
    // 큰 송이 (과일 10개): 높은 발판 위
    fruitBunch(1300, 104),
    ...fruitRow(200, 195, 4),
    ...fruitRow(640, 165, 3),
    ...fruitRow(930, 150, 2),
    ...fruitRow(1270, 130, 4),
    // 대포로 날아가는 길 위
    { x: 1951, y: 169 },
    { x: 2005, y: 155 },
    { x: 2059, y: 141 },
    { x: 2221, y: 129 },
    { x: 2275, y: 135 },
    { x: 2329, y: 141 },
    ...fruitRow(2860, 195, 5),
    ...fruitRow(3360, 120, 3),
    ...fruitRow(3600, 195, 3),
  ],
};
