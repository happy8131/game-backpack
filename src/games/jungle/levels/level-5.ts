import { fruitRow, type JungleLevel } from '../level';

// 5스테이지 "두더지 대장의 굴" (19-3c1, 정글 월드 보스): 싸움터(300~860)에서 큰 두더지 대장을 웃을 때 5번 밟는다.
// 이기면 보스 문(860)이 열리고 결승. 하트 회복은 없고 짝 상자 하나
export const LEVEL_5: JungleLevel = {
  length: 1000,
  start: 60,
  finish: 940,
  checkpoints: [240],
  ground: [{ x: 0, width: 1000, top: 215 }],
  platforms: [],
  enemies: [],
  coconuts: [],
  boxes: [{ kind: 'partner', x: 150 }],
  cannons: [],
  vines: [],
  walls: [{ x: 860, width: 30, height: 200, gate: true }],
  boss: { kind: 'mole', minX: 300, maxX: 860 },
  balloons: [],
  fruits: [...fruitRow(90, 195, 4), ...fruitRow(905, 195, 2)],
};
