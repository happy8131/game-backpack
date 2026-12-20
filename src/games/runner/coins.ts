import { circleBoxOverlap } from '../action/collision';
import { arcCoins, middleSeconds, type Placement } from './coin-paths';
import type { Obstacle } from './course';
import { meetingCenter } from './meeting';
import { COIN_RADIUS, ENERGY_SECONDS, GROUND_Y, TREAT_ENERGY, type ObstacleKind } from './physics';
import { getPlayerBox } from './player';
import { TREAT_POINTS } from './scoring';
import { addScorePopup } from './score-popups';
import type { RunnerEvent, RunnerWorld } from './world';

// 동전 (2026-12-17 추가): 코스 위 배치와 줍기.
// - 장애물마다 "알맞은 때 뛰었을 때 몸이 지나가는 길"을 따라 아치로 놓는다 (높은 기둥은 2단 점프 길)
// - 숙여야 지나가는 장애물(가로대·낮게 나는 새) 밑에는 숙인 몸 높이에 놓는다
// - 높게 나는 새는 서 있으면 지나가므로 땅 위 줄이 그대로 이어진다
// - 움직이는 장애물(통·새)은 달리는 사람과 만나는 곳을 기준으로 놓는다
// - 장애물 사이 땅 위에는 한 줄로 놓는다
// - 변칙 (2026-12-17): 장애물 없는 곳의 하늘 동전(아치·지그재그·하나씩, sky-coins.ts),
//   한 번 점프로 넘는 장애물 중 일부는 동전을 2단 점프 높이에 놓는다(그냥 넘으면 덜 주움)
// 알맞게 뛰면 모두 주울 수 있어서 별 기준(만점 = 동전 전부)을 맞출 수 있다

// 줍는 간식 종류: 사탕(땅 위·장애물 넘는 길), 체리(하늘), 딸기(2단 점프로만 닿는 하늘). 점수는 scoring.ts
export type TreatKind = 'candy' | 'cherry' | 'berry';

export type Coin = {
  // 코스 위 가운데 위치 (x는 코스 시작점부터 거리, y는 화면 높이)
  x: number;
  y: number;
  taken: boolean;
  kind: TreatKind;
};

// 땅 위 동전 간격과 장애물 앞뒤로 비워 둘 거리
const GROUND_SPACING = 46;
const GROUND_MARGIN = 40;
// 땅 위 동전 높이 (서 있거나 숙여도 닿는 높이), 숙여서 줍는 동전 높이와 간격
const GROUND_COIN_OFFSET = -18;
const SLIDE_COIN_Y = GROUND_Y - 10;
const SLIDE_COIN_SPACING = 30;
// 2단 점프로 넘는 장애물, 숙여서 지나가는 장애물
const DOUBLE_KINDS: readonly ObstacleKind[] = ['tall', 'longSpikes', 'bigPit'];
const SLIDE_KINDS: readonly ObstacleKind[] = ['bar', 'birdLow'];

// 숙여서 지나가는 장애물 밑 동전 3개
function slideCoins(center: number): Placement {
  const coins: Coin[] = [-1, 0, 1].map((i) => ({ x: center + i * SLIDE_COIN_SPACING, y: SLIDE_COIN_Y, taken: false, kind: 'candy' }));
  return { coins, takeoff: center - SLIDE_COIN_SPACING * 2, landing: center + SLIDE_COIN_SPACING * 2 };
}

// 장애물 하나의 동전 (높게 나는 새는 없음: 땅 위 줄이 이어진다)
function obstacleCoins(obstacle: Obstacle, speed: number): Placement | null {
  if (obstacle.kind === 'birdHigh' || obstacle.kind === 'fish') return null;
  const center = meetingCenter(obstacle, speed);
  if (SLIDE_KINDS.includes(obstacle.kind)) return slideCoins(center);
  // 스프링: 밟은 곳(가운데)에서 튀어 오른 길
  if (obstacle.kind === 'spring') return arcCoins(center + speed * middleSeconds('spring'), 'spring', speed);
  const double = DOUBLE_KINDS.includes(obstacle.kind) || obstacle.highCoins;
  const placement = arcCoins(center, double ? 'double' : 'single', speed);
  // 한 번 점프로 넘는 장애물 위 2단 점프 높이 간식은 딸기 (그냥 넘으면 못 줍는다)
  if (obstacle.highCoins) for (const coin of placement.coins) coin.kind = 'berry';
  return placement;
}

// 땅 위 한 줄 (from~to 사이, 그 자리 땅 높이에)
function groundCoins(from: number, to: number, levelAt: (x: number) => number): Coin[] {
  const coins: Coin[] = [];
  for (let x = from + GROUND_MARGIN; x <= to - GROUND_MARGIN; x += GROUND_SPACING) {
    coins.push({ x, y: levelAt(x) + GROUND_COIN_OFFSET, taken: false, kind: 'candy' });
  }
  return coins;
}

// 동전을 그 자리 땅 높이로 옮긴다 (GROUND_Y 기준으로 놓은 뒤, 장애물 동전은 장애물 자리 높이로 통째로)
function shiftCoins(coins: Coin[], dy: number): Coin[] {
  for (const coin of coins) coin.y += dy;
  return coins;
}

// 코스 전체 동전 (앞에서부터 차례대로). speedOf: 코스 위치에 따른 달리는 속도 (코스 안에서 조금씩 빨라진다),
// levelAt: 코스 위치의 땅 높이. skyPlacements: 하늘 동전 묶음 (그 자리 땅 높이로 옮겨 둔 것).
// sectionSpans·sectionCoins: 지형 구간 자리와 그 안의 동전 (features.ts가 놓음, 땅 위 줄은 끊는다)
export function placeCoins(
  obstacles: Obstacle[],
  skyPlacements: Placement[],
  sectionSpans: { start: number; end: number }[],
  sectionCoins: Coin[],
  speedOf: (distance: number) => number,
  levelAt: (x: number) => number,
  start: number,
  finish: number
): Coin[] {
  const placements: Placement[] = [];
  for (const obstacle of obstacles) {
    const speed = speedOf(obstacle.x);
    const placement = obstacleCoins(obstacle, speed);
    if (!placement) continue;
    shiftCoins(placement.coins, levelAt(meetingCenter(obstacle, speed)) - GROUND_Y);
    placements.push(placement);
  }
  placements.push(...skyPlacements);
  for (const span of sectionSpans) placements.push({ coins: [], takeoff: span.start - 10, landing: span.end });
  placements.sort((a, b) => a.takeoff - b.takeoff);

  const coins: Coin[] = [];
  let groundFrom = start;
  for (const placement of placements) {
    coins.push(...groundCoins(groundFrom, placement.takeoff, levelAt));
    coins.push(...placement.coins);
    groundFrom = Math.max(groundFrom, placement.landing);
  }
  coins.push(...groundCoins(groundFrom, finish, levelAt));
  coins.push(...sectionCoins);
  return coins.sort((a, b) => a.x - b.x);
}

// 간식 듬성듬성 남기기 (2026-12-19 사용자 의견 "먹는 아이템이 너무 많이 나와"): 붙어 있는 간식 묶음(아치·줄)마다
// 가운데 하나만 남기고(아치면 꼭대기), 남긴 간식끼리는 spacing보다 가깝지 않게 한다
const CLUSTER_GAP = 80;

export function thinTreats(coins: Coin[], spacing: number): Coin[] {
  const picks: Coin[] = [];
  let cluster: Coin[] = [];
  const flush = () => {
    if (cluster.length === 0) return;
    picks.push(cluster[Math.floor(cluster.length / 2)]);
    cluster = [];
  };
  for (const coin of coins) {
    if (cluster.length > 0 && coin.x - cluster[cluster.length - 1].x > CLUSTER_GAP) flush();
    cluster.push(coin);
  }
  flush();
  const kept: Coin[] = [];
  for (const coin of picks) {
    if (kept.length > 0 && coin.x - kept[kept.length - 1].x < spacing) continue;
    kept.push(coin);
  }
  return kept;
}

// 스프링 꼭대기 딸기 (2026-12-21 사용자 요청 "아무것도 없는 벌판의 스프링은 의미가 없다"):
// 스프링으로 튀어 오른 길 꼭대기에 딸기를 하나 놓는다. 보통 점프로는 닿지 않는 높이라 스프링을 밟아야 먹는다.
// 그 근처(clear 안)의 다른 간식은 뺀다
export function springApexFruit(spring: Obstacle, speed: number, level: number): Coin {
  const center = meetingCenter(spring, speed);
  const placement = arcCoins(center + speed * middleSeconds('spring'), 'spring', speed);
  let top = placement.coins[0];
  for (const coin of placement.coins) if (coin.y < top.y) top = coin;
  return { x: top.x, y: top.y + level - GROUND_Y, taken: false, kind: 'berry' };
}

export function addSpringFruit(coins: Coin[], fruits: Coin[], clear: number): Coin[] {
  if (fruits.length === 0) return coins;
  const result = coins.filter((coin) => !fruits.some((fruit) => Math.abs(coin.x - fruit.x) < clear));
  result.push(...fruits);
  return result.sort((a, b) => a.x - b.x);
}

// 과일 더 놓기 (2026-12-20 사용자 요청: 4스테이지부터 과일을 평균 4개쯤 더). 솎아 내고 남은 자리 후보 중
// 코스를 고르게 나눈 곳에 가장 가까운 자리를 골라 체리·딸기를 번갈아 놓는다 (이미 있는 간식과 너무 붙지 않게)
export function addExtraFruit(kept: Coin[], candidates: Coin[], count: number, length: number, minGap: number): Coin[] {
  if (count <= 0) return kept;
  const result = kept.slice();
  for (let i = 0; i < count; i++) {
    const target = (length * (i + 1)) / (count + 1);
    let best: Coin | null = null;
    for (const coin of candidates) {
      if (result.includes(coin)) continue;
      if (result.some((other) => Math.abs(other.x - coin.x) < minGap)) continue;
      if (best === null || Math.abs(coin.x - target) < Math.abs(best.x - target)) best = coin;
    }
    if (best === null) continue;
    result.push({ ...best, kind: i % 2 === 0 ? 'cherry' : 'berry' });
  }
  return result.sort((a, b) => a.x - b.x);
}

// 몸에 닿은 동전을 줍는다. 동전은 코스 순서대로라 화면 왼쪽 끝 뒤로 지나간 것은 다시 보지 않는다
// (뒤로 걸어 놓친 간식을 주울 수 있게, 기준은 몸이 아니라 화면 왼쪽 끝)
export function collectCoins(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const box = getPlayerBox(world);
  // 몸 왼쪽 끝의 코스 위치 = 달린 거리
  const left = world.distance;
  const right = left + box.width;
  while (world.nextCoin < world.coins.length && world.coins[world.nextCoin].x + COIN_RADIUS < world.scroll) {
    world.nextCoin += 1;
  }
  for (let i = world.nextCoin; i < world.coins.length; i++) {
    const coin = world.coins[i];
    if (coin.x - COIN_RADIUS > right) break;
    if (coin.taken) continue;
    const circle = { x: coin.x - left + box.x, y: coin.y, radius: COIN_RADIUS };
    if (!circleBoxOverlap(circle, box)) continue;
    coin.taken = true;
    world.coinsTaken += 1;
    world.energy = Math.min(ENERGY_SECONDS, world.energy + TREAT_ENERGY[coin.kind]);
    world.score += TREAT_POINTS[coin.kind];
    addScorePopup(world, coin.x, coin.y - 14, TREAT_POINTS[coin.kind]);
    events.push({ type: 'coin', score: world.score });
  }
}
