import { fruitRow, type JungleLevel } from '../level';

// 20스테이지 "말벌 여왕의 둥지" (19-3c4, 마지막 보스): 싸움터(300~860) 위를 8자로 나는 말벌 여왕.
// 낮게 덮쳐 올 때 코코넛을 던져 맞힌다 (5번, 밟거나 구르면 다침). 맞을 때마다 졸개 말벌을 부른다.
// 싸움터 코코넛이 다 깨지면 다시 생긴다. 이기면 보스 문(860)이 열리고 결승. 짝 상자 하나
export const LEVEL_20: JungleLevel = {
  theme: 'snow',
  pace: 1.2,
  length: 1000,
  start: 60,
  finish: 940,
  checkpoints: [240],
  ground: [{ x: 0, width: 1000, top: 215 }],
  platforms: [],
  enemies: [],
  coconuts: [{ x: 400 }, { x: 580 }, { x: 760 }],
  boxes: [{ kind: 'partner', x: 150 }],
  cannons: [],
  vines: [],
  walls: [{ x: 860, width: 30, height: 200, gate: true }],
  boss: { kind: 'queen', minX: 300, maxX: 860 },
  balloons: [],
  fruits: [...fruitRow(90, 195, 4), ...fruitRow(905, 195, 2)],
};
