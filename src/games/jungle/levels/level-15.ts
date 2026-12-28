import { fruitRow, type JungleLevel } from '../level';

// 15스테이지 "악어거북의 웅덩이" (19-3c3, 폭포 월드 보스): 싸움터(300~860)의 큰 악어거북.
// 목을 내밀어 문 뒤 머리가 땅에 박혀 꼼짝 못 할 때 머리를 밟는다 (3번). 등딱지는 밟아도 튕기기만.
// 체력이 줄면 박힐 때마다 물결이 양쪽으로 밀려온다. 이기면 보스 문(860)이 열리고 결승. 짝 상자 하나
export const LEVEL_15: JungleLevel = {
  theme: 'waterfall',
  pace: 1.15,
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
  boss: { kind: 'turtle', minX: 300, maxX: 860 },
  balloons: [],
  fruits: [...fruitRow(90, 195, 4), ...fruitRow(905, 195, 2)],
};
