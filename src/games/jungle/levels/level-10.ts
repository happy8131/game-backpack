import { fruitRow, type JungleLevel } from '../level';

// 10스테이지 "박쥐 왕의 둥지" (19-3c2, 동굴 월드 보스): 싸움터(300~860)의 큰 박쥐 왕.
// 낮게 덮쳐 올 때 코코넛을 던져 맞히면 떨어져 어지러워하고, 그때 밟는다 (3번). 코코넛이 다 깨지면 잠시 뒤 다시 생긴다.
// 이기면 보스 문(860)이 열리고 결승. 짝 상자 하나
export const LEVEL_10: JungleLevel = {
  theme: 'cave',
  pace: 1.1,
  length: 1000,
  start: 60,
  finish: 940,
  checkpoints: [240],
  ground: [{ x: 0, width: 1000, top: 215 }],
  platforms: [],
  enemies: [],
  coconuts: [{ x: 360 }, { x: 580 }, { x: 800 }],
  boxes: [{ kind: 'partner', x: 150 }],
  cannons: [],
  vines: [],
  walls: [{ x: 860, width: 30, height: 200, gate: true }],
  boss: { kind: 'bat', minX: 300, maxX: 860 },
  balloons: [],
  fruits: [...fruitRow(90, 195, 4), ...fruitRow(905, 195, 2)],
};
