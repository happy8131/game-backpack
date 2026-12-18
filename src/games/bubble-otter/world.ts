import type { Particle } from '../action/particles';
import { createBoss, type Boss } from './boss';
import type { Bubble } from './bubbles';
import type { Item } from './items';
import type { Jet } from './water-cannon';
import { createEnemy, type Enemy } from './enemies';
import type { LevelMap } from './levels';
import { BUBBLE_WORLD_SIZE, MAX_HEARTS, OTTER_HEIGHT, TILE } from './physics';
import type { BubbleConfig } from './stages';
import type { Spike } from './spikes';
import type { BubbleTheme } from './themes';
import type { Treat } from './treats';

// 버블 해달 한 판의 상태 (게임 반복이 UI 스레드에서 매 프레임 바꾼다)

// 하는 중 / 마지막 적을 잡고 간식을 줍는 시간 / 클리어 / 하트를 다 잃음
export type BubblePhase = 'playing' | 'clearing' | 'cleared' | 'failed';

export type Otter = {
  // 발 가운데 위치
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
  // 바라보는 쪽 (1 오른쪽, -1 왼쪽): 방울을 쏘는 방향
  facing: 1 | -1;
  // 발판을 떠난 뒤 흐른 시간 (끝에서 걸어 나가도 잠깐은 점프 가능)
  airTime: number;
  // 점프 버튼을 누른 뒤 남은 기억 시간 (땅에 닿자마자 뛴다)
  jumpBuffer: number;
  // 걷는 모습 흔들기용 시간
  walkTime: number;
};

export type BubbleWorld = {
  phase: BubblePhase;
  time: number;
  map: LevelMap;
  theme: BubbleTheme;
  // 구간이 뒤로 갈수록 적 전체가 빨라진다
  enemySpeed: number;
  otter: Otter;
  hearts: number;
  // 맞은 뒤 남은 무적 시간
  invincible: number;
  hits: number;
  score: number;
  // 떠 있는 방울, 다음 방울까지 남은 시간
  bubbles: Bubble[];
  shootCooldown: number;
  enemies: Enemy[];
  // 잡은 적이 바뀐 간식
  treats: Treat[];
  // 과일 비: 아직 떨어뜨릴 과일 수, 다음 과일까지 남은 시간
  fruitRainLeft: number;
  fruitRainTimer: number;
  // 마지막으로 적을 잡은 때 (클리어까지 기다리는 시간 계산)
  lastKillAt: number;
  // 보스 판의 보스 (없으면 null), 보스가 던진 성게 가시
  boss: Boss | null;
  spikes: Spike[];
  // 아이템 (items.ts): 떨어져 있는 것, 남은 물대포 수, 이번 판에 이미 떨어뜨렸는지, 날아가는 물대포 줄기
  items: Item[];
  cannonShots: number;
  cannonDropped: boolean;
  heartDropped: boolean;
  jets: Jet[];
  // 물살 경고가 났는지 (보스 판은 처음부터 true로 두어 나지 않게)
  hurried: boolean;
  // 방울 터지는 조각 효과
  particles: Particle[];
};

// 해달 시작 자리: 바닥 왼쪽
function startOtter(): Otter {
  return {
    x: TILE * 2.5,
    y: BUBBLE_WORLD_SIZE.height - TILE,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 1,
    airTime: 0,
    jumpBuffer: 0,
    walkTime: 0,
  };
}

export function createBubbleWorld(config: BubbleConfig): BubbleWorld {
  return {
    phase: 'playing',
    time: 0,
    map: config.map,
    theme: config.theme,
    enemySpeed: config.enemySpeed,
    otter: startOtter(),
    hearts: MAX_HEARTS,
    invincible: 0,
    hits: 0,
    score: 0,
    bubbles: [],
    shootCooldown: 0,
    enemies: config.enemies.map((spawn) => createEnemy(spawn)),
    treats: [],
    fruitRainLeft: 0,
    fruitRainTimer: 0,
    lastKillAt: 0,
    boss: config.boss ? createBoss(config.boss) : null,
    spikes: [],
    items: [],
    cannonShots: 0,
    cannonDropped: false,
    heartDropped: false,
    jets: [],
    hurried: config.boss !== undefined,
    particles: [],
  };
}

// 사건: 소리·진동(18-2d)과 화면 표시(점수, 하트, 결과)에 쓴다
export type BubbleEvent =
  | { type: 'jump' }
  | { type: 'shoot' }
  | { type: 'pop' }
  | { type: 'bounce' }
  | { type: 'trap' }
  | { type: 'escape' }
  | { type: 'kill'; count: number }
  | { type: 'treat' }
  | { type: 'hit'; hearts: number }
  | { type: 'score'; score: number }
  | { type: 'clear'; score: number; hits: number }
  | { type: 'fail' }
  | { type: 'hurry' }
  | { type: 'bossThrow' }
  | { type: 'bossLeap' }
  | { type: 'bossLand' }
  | { type: 'bossHit'; hp: number; maxHp: number }
  | { type: 'bossDefeated' }
  | { type: 'cannon'; shots: number }
  | { type: 'jet'; shots: number }
  | { type: 'heal'; hearts: number };

// 몸 위쪽 y
export function otterTop(otter: Otter): number {
  'worklet';
  return otter.y - OTTER_HEIGHT;
}
