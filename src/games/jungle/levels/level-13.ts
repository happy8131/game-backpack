import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 13스테이지 "물기둥 폭포" (19-3c3): 솟구치는 물기둥을 디딤돌 삼아 강을 건너고(차례로 솟는다),
// 공작새(2027-01-01)를 타면 톡톡 날아서도 건넌다. 다 솟을 때 위에 서 있으면 높이 튀어 올라 높은 절벽(1600~2100)에 오른다
export const LEVEL_13: JungleLevel = {
  theme: 'waterfall',
  pace: 1.15,
  length: 3400,
  start: 60,
  finish: 3300,
  checkpoints: [1700, 2950],
  ground: [
    { x: 0, width: 600, top: 215 },
    { x: 950, width: 550, top: 215 },
    { x: 1600, width: 500, top: 110 },
    { x: 2100, width: 400, top: 215 },
    { x: 2860, width: 540, top: 215 },
  ],
  platforms: [{ x: 1150, y: 150, width: 70 }],
  spouts: [
    // 디딤돌 셋 (조금씩 늦게 솟는다)
    { x: 670, top: 200, phase: 0 },
    { x: 765, top: 200, phase: -0.6 },
    { x: 860, top: 200, phase: -1.2 },
    // 절벽 앞: 위에 서 있다가 다 솟으면 절벽 위로
    { x: 1550, top: 190, phase: 0 },
    // 둘째 강 (2500~2860)
    { x: 2580, top: 195, phase: 0 },
    { x: 2680, top: 180, phase: -0.6 },
    { x: 2775, top: 195, phase: -1.2 },
  ],
  enemies: [
    { kind: 'turtle', x: 400, minX: 250, maxX: 510 },
    { kind: 'frog', x: 1200 },
    { kind: 'turtle', x: 1330, minX: 1250, maxX: 1410 },
    { kind: 'mole', x: 1850, minX: 1700, maxX: 2050 },
    { kind: 'turtle', x: 2280, minX: 2150, maxX: 2390 },
    { kind: 'turtle', x: 3100, minX: 2980, maxX: 3250 },
    { kind: 'parrot', x: 1250, y: 140, minX: 1000, maxX: 1450 },
  ],
  coconuts: [{ x: 1080 }],
  boxes: [
    { kind: 'partner', x: 150 },
    // 🦚 톡톡 날아 강과 절벽을 넘는다 (깃발마다 다시 탈 수 있다)
    { kind: 'peacock', x: 215 },
    { kind: 'peacock', x: 1760, y: 110 },
    { kind: 'partner', x: 2960 },
  ],
  cannons: [],
  vines: [],
  letters: [
    { x: 765, y: 150 },
    { x: 1185, y: 118 },
    { x: 1550, y: 70 },
    { x: 2680, y: 120 },
  ],
  balloons: [{ kind: 'red', x: 1640, y: 40 }],
  fruits: [
    // 공작새로 날며 먹는 하늘 과일 길
    ...fruitArc(640, 130, 6, 270, 30),
    ...fruitArc(2530, 115, 6, 290, 35),
    ...fruitRow(120, 195, 4),
    ...fruitRow(670, 180, 3, 95),
    ...fruitRow(1040, 195, 4),
    ...fruitRow(1160, 130, 3),
    ...fruitArc(1470, 125, 4, 100, 40),
    ...fruitRow(1660, 90, 6),
    fruitBunch(2160, 150),
    ...fruitRow(2150, 195, 5),
    ...fruitRow(2580, 160, 3, 98),
    ...fruitRow(2950, 195, 6),
  ],
};
