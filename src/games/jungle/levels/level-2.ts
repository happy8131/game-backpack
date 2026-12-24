import { fruitArc, fruitBunch, fruitRow, type JungleLevel } from '../level';

// 2스테이지: 구르기(줄줄이 잡기), 구르다 뛰어 구덩이 넘기, 코코넛 집어 던지기 (투구 딱정벌레)
// 19-3b: 흔들리는 덩굴로 넓은 구덩이 건너기(날다람쥐는 활강으로도), 멧돼지 타고 땅 적 줄을 들이받기, 시작·깃발 뒤 짝 상자
export const LEVEL_2: JungleLevel = {
  length: 3250,
  start: 60,
  finish: 3150,
  checkpoints: [1000, 1720],
  ground: [
    { x: 0, width: 800, top: 215 },
    { x: 920, width: 580, top: 215 },
    { x: 1700, width: 1550, top: 215 },
  ],
  platforms: [{ x: 2950, y: 150, width: 80 }],
  enemies: [
    { kind: 'mole', x: 330, minX: 260, maxX: 560 },
    { kind: 'mole', x: 390, minX: 260, maxX: 560 },
    { kind: 'mole', x: 450, minX: 260, maxX: 560 },
    { kind: 'mole', x: 1200, minX: 1100, maxX: 1300 },
    { kind: 'beetle', x: 1380, minX: 1310, maxX: 1490 },
    { kind: 'frog', x: 1850 },
    { kind: 'frog', x: 1960 },
    // 멧돼지로 들이받는 줄
    { kind: 'mole', x: 2320, minX: 2280, maxX: 2640 },
    { kind: 'beetle', x: 2400, minX: 2280, maxX: 2640 },
    { kind: 'mole', x: 2480, minX: 2280, maxX: 2640 },
    { kind: 'beetle', x: 2560, minX: 2280, maxX: 2640 },
    { kind: 'mole', x: 2950, minX: 2860, maxX: 3100 },
  ],
  coconuts: [{ x: 1010 }],
  boxes: [
    { kind: 'partner', x: 200 },
    { kind: 'partner', x: 1060 },
    { kind: 'boar', x: 2150 },
    { kind: 'partner', x: 2750 },
  ],
  cannons: [],
  vines: [{ x: 1590, y: 45, length: 120 }],
  // 빨강 풍선: 결승 앞 발판 위에서 한 번 더 뛰어야 닿는다
  balloons: [{ kind: 'red', x: 2990, y: 80 }],
  fruits: [
    // 큰 송이 (과일 10개): 땅 적 줄 위, 멧돼지로 뛰어야 닿는다
    fruitBunch(2440, 120),
    ...fruitRow(300, 195, 6),
    ...fruitArc(790, 190, 5, 140, 70),
    ...fruitRow(1060, 195, 4),
    ...fruitArc(1530, 150, 5, 150, 50),
    ...fruitRow(1780, 195, 4),
    ...fruitRow(2300, 185, 6),
    ...fruitRow(2960, 130, 3),
    ...fruitRow(3040, 195, 4),
  ],
};
