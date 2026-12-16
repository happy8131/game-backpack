import { createSeededRandom, hashSeed, type RandomSource } from '../seeded-random';
import { createBossFightElite, createEliteFormation, createFormation, createMinionFormation } from './formations';
import { ELITE_BREAK_SECONDS, type EnemyKind } from './physics';
import type { SkyShooterStage } from './stages';

// 적 무리 배치: 스테이지 설정으로 "몇 초에 어떤 적이 어디서 어떤 길로 나오는지" 목록을 만든다
// (같은 스테이지는 늘 같은 배치). 무리 모양은 formations.ts.

// 적이 날아가는 길
// - straight: 처음 방향 그대로 (가로 줄, V자, 대각선)
// - snake: S자로 흔들리며 내려옴
// - swoop: 옆에서 가로로 들어와 곡선을 그리며 아래로
// - loop: 내려오다가 한 바퀴 돌고 다시 내려감
export type EnemyPath = 'straight' | 'snake' | 'swoop' | 'loop';

export type Spawn = {
  // 게임 시작 뒤 나오는 시각(초)
  time: number;
  kind: EnemyKind;
  path: EnemyPath;
  // 나오는 위치(가운데)와 처음 방향 (0 = 아래쪽)
  x: number;
  y: number;
  heading: number;
  // 도는 쪽 (1 또는 -1)
  dir: number;
  // 멈추는 높이 (포대기·돌진기·저격기) 또는 한 바퀴 도는 높이 (loop)
  holdY: number;
};

// 시작하고 첫 무리가 나올 때까지 비워 두는 시간(초)
const START_DELAY = 1.5;

// 이번 무리의 적 종류: 첫 무리는 늘 가장 쉬운 적, 그다음은 정찰기를 조금 더 자주
function pickKind(random: RandomSource, kinds: readonly EnemyKind[], wave: number): EnemyKind {
  if (wave === 0) return kinds[0];
  if (random() < 0.3) return 'scout';
  return kinds[Math.floor(random() * kinds.length)];
}

// 중간 보스가 나올 무리 순서: 무리 사이사이에 고르게 (예: 등장 2번이면 1/3, 2/3 지점)
function eliteWaveIndexes(waveCount: number, eliteCount: number): number[] {
  return Array.from({ length: eliteCount }, (_, i) => Math.round((waveCount * (i + 1)) / (eliteCount + 1)));
}

export function createSpawns(stage: SkyShooterStage): Spawn[] {
  const { waveCount, waveGap, kinds, elites } = stage.config;
  const random = createSeededRandom(hashSeed(stage.id));
  const eliteAt = eliteWaveIndexes(waveCount, elites.length);
  const spawns: Spawn[] = [];
  let time = START_DELAY;
  for (let wave = 0; wave < waveCount; wave++) {
    // 중간 보스가 나오면 그 뒤 일반 무리는 잠깐 쉬었다가 나온다
    const eliteIndex = eliteAt.indexOf(wave);
    if (eliteIndex !== -1) {
      spawns.push(...createEliteFormation(elites[eliteIndex], time));
      time += ELITE_BREAK_SECONDS;
    }
    const kind = pickKind(random, kinds, wave);
    spawns.push(...createFormation(random, kind, time, wave === 0));
    time += waveGap;
  }
  return spawns.sort((a, b) => a.time - b.time);
}

// 보스전 부하: 보스가 자리를 잡은 뒤 첫 무리까지 시간(초), 미리 만들어 두는 무리 수 (보스전이 이보다 길면 더 안 나옴)
const MINION_FIRST_DELAY = 2.5;
const MINION_WAVES = 40;

// 보스전 부하 등장 목록. time은 보스가 자리를 잡은 뒤 흐른 시간 기준이다.
// 보스전 중간 보스(bossElites)도 여기에 함께 넣는다. 부하 배치는 그대로 두려고 난수를 따로 쓴다.
export function createMinionSpawns(stage: SkyShooterStage): Spawn[] {
  const { minions, bossElites } = stage.config.boss;
  const spawns: Spawn[] = [];
  if (minions) {
    const random = createSeededRandom(hashSeed(`${stage.id}-minions`));
    for (let wave = 0; wave < MINION_WAVES; wave++) {
      const kind = minions.kinds[Math.floor(random() * minions.kinds.length)];
      spawns.push(...createMinionFormation(random, kind, MINION_FIRST_DELAY + wave * minions.interval));
    }
  }
  if (bossElites) {
    const random = createSeededRandom(hashSeed(`${stage.id}-boss-elite`));
    spawns.push(...createBossFightElite(random, bossElites.at, bossElites.count));
  }
  return spawns.sort((a, b) => a.time - b.time);
}
