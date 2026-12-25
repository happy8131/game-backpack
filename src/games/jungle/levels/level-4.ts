import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 4스테이지 "앵무새 나무 꼭대기" (19-3c1): 씨앗을 뱉는 앵무새, 덩굴 줄타기 여러 개, 자동 대포 둘로 낭떠러지 건너기.
// 깨지는 벽(2300) 뒤에 보너스 방 (파랑 풍선 +3, 마지막 글자 조각)
export const LEVEL_4: JungleLevel = {
  length: 3400,
  start: 60,
  finish: 3300,
  checkpoints: [1210, 2040],
  ground: [
    { x: 0, width: 600, top: 215 },
    { x: 600, width: 400, top: 185 },
    { x: 1200, width: 500, top: 215 },
    { x: 2000, width: 550, top: 215 },
    { x: 2950, width: 450, top: 215 },
    // 보너스 방 (3700~4040): 양옆 높은 벽, 바닥, 발판
    { x: 3670, width: 30, top: 0 },
    { x: 3700, width: 340, top: 215 },
    { x: 4040, width: 30, top: 0 },
  ],
  platforms: [
    { x: 380, y: 150, width: 70 },
    { x: 3760, y: 160, width: 70 },
    { x: 3900, y: 130, width: 70 },
  ],
  enemies: [
    { kind: 'mole', x: 420, minX: 300, maxX: 590 },
    { kind: 'parrot', x: 820, y: 120, minX: 700, maxX: 960 },
    { kind: 'parrot', x: 1400, y: 148, minX: 1260, maxX: 1540 },
    { kind: 'beetle', x: 2150, minX: 2060, maxX: 2280 },
    { kind: 'parrot', x: 2200, y: 148, minX: 2020, maxX: 2480 },
    { kind: 'frog', x: 3060 },
    { kind: 'parrot', x: 3150, y: 148, minX: 3000, maxX: 3280 },
  ],
  coconuts: [{ x: 250 }, { x: 2110 }],
  boxes: [
    { kind: 'partner', x: 150 },
    { kind: 'partner', x: 1240 },
    { kind: 'partner', x: 2080 },
  ],
  // 낭떠러지(2550~2950): 땅 끝 자동 대포 → 공중 자동 대포 → 건너편
  cannons: [
    { kind: 'auto', x: 2525, y: 190, angle: -14.5 },
    { kind: 'auto', x: 2795, y: 120, angle: -20 },
  ],
  // 구덩이 둘: 덩굴 하나, 덩굴 둘 이어 타기
  vines: [
    { x: 1090, y: 45, length: 120 },
    { x: 1790, y: 40, length: 120 },
    { x: 1905, y: 40, length: 120, phase: Math.PI },
  ],
  // 깨지는 벽: 코코넛(2110)을 던져 부수면 보너스 방 입구
  walls: [{ x: 2300, height: 44, bonus: 0 }],
  bonusRooms: [{ x: 3700, seconds: 10 }],
  letters: [
    { x: 700, y: 118 },
    { x: 1090, y: 150 },
    { x: 1848, y: 112 },
    { x: 3935, y: 95 },
  ],
  balloons: [
    // 빨강: 첫 대포로 날아가는 길 위
    { kind: 'red', x: 2660, y: 155 },
    // 파랑 (+3): 보너스 방 높은 발판 위
    { kind: 'blue', x: 3990, y: 120 },
  ],
  fruits: [
    ...fruitRow(120, 195, 4),
    ...fruitRow(390, 130, 3),
    ...fruitRow(640, 165, 5),
    ...fruitArc(1020, 160, 5, 150, 50),
    ...fruitRow(1300, 195, 5),
    ...fruitArc(1740, 150, 6, 230, 50),
    fruitBunch(2420, 150),
    ...fruitRow(2990, 195, 5),
    ...fruitRow(3180, 195, 4),
    // 보너스 방
    ...fruitRow(3730, 195, 6),
    ...fruitRow(3772, 140, 3),
    ...fruitRow(3912, 110, 3),
    ...fruitArc(3830, 195, 6, 180, 80),
  ],
};
