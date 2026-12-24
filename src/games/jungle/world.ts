import type { Particle } from '../action/particles';
import { ENEMY_SPECS, type EnemyKind } from './enemy-specs';
import type { GroundPiece, JungleLevel, PlatformPiece } from './level';
import { MAX_HEARTS, PLAYER_HEIGHT, PLAYER_WIDTH } from './physics';
import { groundTopAt } from './terrain';

// 정글 모험 세계 상태 (UI 스레드에서 매 프레임 바뀜)

export type JunglePhase = 'ready' | 'running' | 'down' | 'cleared' | 'failed';
export type DownReason = 'hit' | 'pit';

export type JunglePlayer = {
  // 몸 왼쪽 위가 아니라 발 가운데 기준: x = 가운데, y = 발바닥
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  // 땅을 벗어난 뒤 흐른 시간 (점프 받아 주기)
  airTime: number;
  // 점프로 올라가는 중인지 (손을 떼면 줄이기 위해)
  rising: boolean;
  // 구르기 남은 시간, 쉬는 시간
  rollTime: number;
  rollCooldown: number;
  // 구르다 뛰어 생긴 앞으로 가는 빠르기 (공중에서 걷기보다 빠르게)
  momentum: number;
  // 들고 있는 코코넛 번호 (-1이면 없음)
  carrying: number;
  // 걷기 그림 흔들림용 누적 거리
  walkCycle: number;
};

export type JungleEnemy = {
  kind: EnemyKind;
  x: number;
  // 땅 적: 발 높이. 말벌: 가운데 높이
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  axis: 'vertical' | 'horizontal';
  alive: boolean;
  // 쓰러진 뒤 흐른 시간 (날아가며 사라지는 모습)
  defeatTime: number;
  // 개구리 점프·말벌 흔들림 시계
  timer: number;
};

export type CoconutState = 'idle' | 'held' | 'thrown' | 'broken';

export type JungleCoconut = {
  x: number;
  // 가운데 높이
  y: number;
  vx: number;
  vy: number;
  state: CoconutState;
  kills: number;
  spin: number;
  homeX: number;
  homeY: number;
};

export type JungleFruit = { x: number; y: number; taken: boolean };

export type JungleEvent =
  | { type: 'start' }
  | { type: 'jump' }
  | { type: 'roll' }
  | { type: 'grab' }
  | { type: 'throw' }
  | { type: 'fruit'; score: number }
  | { type: 'defeat'; score: number }
  | { type: 'coconutBreak' }
  | { type: 'checkpoint' }
  | { type: 'down'; reason: DownReason; hearts: number; score: number }
  | { type: 'respawn' }
  | { type: 'fail'; reason: DownReason }
  | { type: 'clear'; score: number; fruits: number; hits: number };

export type JungleWorld = {
  phase: JunglePhase;
  level: {
    length: number;
    finish: number;
    checkpoints: readonly number[];
    ground: readonly GroundPiece[];
    platforms: readonly PlatformPiece[];
  };
  player: JunglePlayer;
  enemies: JungleEnemy[];
  coconuts: JungleCoconut[];
  fruits: JungleFruit[];
  particles: Particle[];
  hearts: number;
  score: number;
  hits: number;
  fruitsTaken: number;
  checkpointX: number;
  // 쓰러진 뒤 다시 시작까지 남은 시간, 마지막 쓰러진 이유
  downTime: number;
  downReason: DownReason;
  invincible: number;
  cameraX: number;
  time: number;
  shake: number;
  clearTime: number;
};

function createPlayer(level: JungleLevel['ground'], x: number): JunglePlayer {
  return {
    x,
    y: groundTopAt(level, x) ?? 215,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    airTime: 0,
    rising: false,
    rollTime: 0,
    rollCooldown: 0,
    momentum: 0,
    carrying: -1,
    walkCycle: 0,
  };
}

// 놓인 땅 조각 끝까지 걷게 한다 (오가는 범위를 따로 안 적었을 때)
function pieceRange(ground: readonly GroundPiece[], x: number): { min: number; max: number } {
  const piece = ground.find((item) => x >= item.x && x <= item.x + item.width);
  return piece ? { min: piece.x + 4, max: piece.x + piece.width - 4 } : { min: x, max: x };
}

export function createJungleWorld(level: JungleLevel): JungleWorld {
  const enemies = level.enemies.map((placement): JungleEnemy => {
    const spec = ENEMY_SPECS[placement.kind];
    const range = pieceRange(level.ground, placement.x);
    const y = placement.y ?? groundTopAt(level.ground, placement.x) ?? 215;
    return {
      kind: placement.kind,
      x: placement.x,
      y,
      baseX: placement.x,
      baseY: y,
      vx: spec.speed > 0 ? -spec.speed : 0,
      vy: 0,
      minX: placement.minX ?? range.min,
      maxX: placement.maxX ?? range.max,
      axis: placement.axis ?? 'vertical',
      alive: true,
      defeatTime: 0,
      // 개구리끼리 같이 뛰지 않게 시작 시계를 어긋나게
      timer: (placement.x % 97) / 97,
    };
  });
  const coconuts = level.coconuts.map((item): JungleCoconut => {
    const top = item.y ?? groundTopAt(level.ground, item.x) ?? 215;
    return { x: item.x, y: top - 9, vx: 0, vy: 0, state: 'idle', kills: 0, spin: 0, homeX: item.x, homeY: top - 9 };
  });
  return {
    phase: 'ready',
    level: {
      length: level.length,
      finish: level.finish,
      checkpoints: level.checkpoints,
      ground: level.ground,
      platforms: level.platforms,
    },
    player: createPlayer(level.ground, level.start),
    enemies,
    coconuts,
    fruits: level.fruits.map((fruit) => ({ x: fruit.x, y: fruit.y, taken: false })),
    particles: [],
    hearts: MAX_HEARTS,
    score: 0,
    hits: 0,
    fruitsTaken: 0,
    checkpointX: level.start,
    downTime: 0,
    downReason: 'hit',
    invincible: 0,
    cameraX: 0,
    time: 0,
    shake: 0,
    clearTime: 0,
  };
}

// 주인공 몸 상자 (구를 때는 낮아짐)
export function playerBox(player: JunglePlayer, rollHeight: number): { x: number; y: number; width: number; height: number } {
  'worklet';
  const height = player.rollTime > 0 ? rollHeight : PLAYER_HEIGHT;
  return { x: player.x - PLAYER_WIDTH / 2, y: player.y - height, width: PLAYER_WIDTH, height };
}

// 다시 시작할 때 주인공을 깃발 자리에 세운다
export function placePlayer(world: JungleWorld, x: number): void {
  'worklet';
  const player = world.player;
  player.x = x;
  player.y = groundTopAt(world.level.ground, x) ?? 215;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.onGround = true;
  player.airTime = 0;
  player.rising = false;
  player.rollTime = 0;
  player.rollCooldown = 0;
  player.momentum = 0;
  player.carrying = -1;
}
