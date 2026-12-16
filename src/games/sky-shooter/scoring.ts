import type { StarCount } from '../stages';
import type { BossKind, EnemyKind } from './physics';
import { CARRIER_TURRET_BONUS, CARRIER_TURRET_COUNT, CARRIER_TURRET_HP } from './bosses/carrier';
import { SPLITTER_HALF_BONUS, SPLITTER_HALF_COUNT } from './bosses/splitter';
import { ENEMY_KINDS, SHIELD_HP } from './physics';
import type { ScoreStars, SkyShooterStage } from './stages';
import { createMinionSpawns, createSpawns } from './waves';

// 점수 규칙 (2026-12-16 결정): 적을 잡아야 높은 점수.
// - 때릴 때마다 모든 적이 똑같이 +10
// - 잡으면 강한 적일수록 큰 보너스, 보스가 가장 큼 (방패기는 방패를 맞혀도 +10, 모함형 포대는 맞히면 +10·부수면 +300, 분열형 조각은 부수면 +500)
// - 내가 맞으면 -500 (0 아래로는 내려가지 않음)
// 별은 그 스테이지의 기본 점수(보스 전 적 + 중간 보스 + 보스를 모두 잡았을 때) 대비 비율로 매긴다.
// 보스전 부하는 계속 나오므로 기본 점수에서 빼고 보너스로 둔다.

export const HIT_POINTS = 10;
export const HIT_PENALTY = 500;

const KILL_BONUS: Record<EnemyKind, number> = {
  scout: 50,
  zigzag: 100,
  diver: 100,
  sniper: 200,
  gunner: 300,
  shield: 250,
  mine: 150,
  elite: 1000,
};
const BOSS_BONUS = 3000;
const FINAL_BOSS_BONUS = 5000;

export function killBonus(kind: EnemyKind): number {
  'worklet';
  return KILL_BONUS[kind];
}

export function bossBonus(kind: BossKind): number {
  'worklet';
  return kind === 'fortress' || kind === 'citadel' ? FINAL_BOSS_BONUS : BOSS_BONUS;
}

// 적 하나를 끝까지 잡았을 때 얻는 점수 (때린 점수 + 보너스). 방패기는 방패를 맞혀도 +10이라 방패 체력도 더한다
function enemyValue(kind: EnemyKind): number {
  const hits = ENEMY_KINDS[kind].hp + (kind === 'shield' ? SHIELD_HP : 0);
  return hits * HIT_POINTS + KILL_BONUS[kind];
}

// 보스 부품을 모두 부쉈을 때 더 얻는 점수: 모함형 포대(맞힌 점수 + 보너스), 분열형 조각(보너스, 맞힌 점수는 보스 체력에 포함)
function bossPartsValue(kind: BossKind): number {
  if (kind === 'carrier') return CARRIER_TURRET_COUNT * (CARRIER_TURRET_HP * HIT_POINTS + CARRIER_TURRET_BONUS);
  if (kind === 'splitter') return SPLITTER_HALF_COUNT * SPLITTER_HALF_BONUS;
  return 0;
}

// 기본 점수: 보스 전 적(중간 보스 포함), 보스전 중간 보스, 보스를 모두 잡았을 때
export function getBaseScore(stage: SkyShooterStage): number {
  const waves = createSpawns(stage).reduce((sum, spawn) => sum + enemyValue(spawn.kind), 0);
  const bossFightElites = createMinionSpawns(stage)
    .filter((spawn) => spawn.kind === 'elite')
    .reduce((sum, spawn) => sum + enemyValue(spawn.kind), 0);
  const { kind, hp } = stage.config.boss;
  return waves + bossFightElites + hp * HIT_POINTS + bossBonus(kind) + bossPartsValue(kind);
}

// 기본 점수 대비 비율로 별 1~5개
export function calculateScoreStars(score: number, baseScore: number, stars: ScoreStars): StarCount {
  const ratio = baseScore > 0 ? score / baseScore : 0;
  if (ratio >= stars.five) return 5;
  if (ratio >= stars.four) return 4;
  if (ratio >= stars.three) return 3;
  if (ratio >= stars.two) return 2;
  return 1;
}
