import type { EnemyKind } from './enemies';
import { FRUIT_RAIN_COUNT } from './physics';

// 버블 해달 점수 (2026-12-17 기획): 가두기 +10, 잡기 보너스, 간식 줍기, 연쇄 보너스, 맞으면 -50(0 아래로 안 내려감)

export const TRAP_POINTS = 10;
export const KILL_POINTS: Record<EnemyKind, number> = { crab: 100, jelly: 150, puffer: 150, dart: 200, gull: 250 };
// 잡은 적이 바뀌는 간식과 점수: 꽃게 → 조개, 해파리 → 복숭아, 복어 → 딸기, 돌진 물고기 → 수박, 갈매기 → 생선
export const TREAT_POINTS: Record<EnemyKind, number> = { crab: 50, jelly: 80, puffer: 100, dart: 120, gull: 150 };
export const HIT_PENALTY = 50;
// 보스: 방울로 맞힐 때마다, 쓰러뜨리면
export const BOSS_HIT_POINTS = 20;
export const BOSS_DEFEAT_POINTS = 500;
// 보스를 쓰러뜨린 뒤 과일 비의 과일 하나 점수. 별 기준에는 과일 절반을 줍는다고 보고 넣는다
export const FRUIT_RAIN_POINTS = 20;
const FRUIT_RAIN_EXPECTED = 0.5;

// 한 번에 여러 마리를 잡으면 보너스: 2마리 +100, 3마리 +300, 4마리 +600 …
export function chainBonus(kills: number): number {
  'worklet';
  return kills >= 2 ? (100 * (kills - 1) * kills) / 2 : 0;
}

// 별 기준이 되는 기본 점수: 모든 적을 가두고 잡고 간식을 다 주웠을 때 (연쇄 보너스는 빼서, 연쇄는 덤이 된다).
// 보스 판은 보스 체력만큼 맞히고 쓰러뜨린 점수 (부하 꽃게는 덤)
export function getBaseScore(enemies: readonly EnemyKind[], bossHp = 0): number {
  const enemyScore = enemies.reduce((sum, kind) => sum + TRAP_POINTS + KILL_POINTS[kind] + TREAT_POINTS[kind], 0);
  const fruitRain = Math.round(FRUIT_RAIN_COUNT * FRUIT_RAIN_POINTS * FRUIT_RAIN_EXPECTED);
  return enemyScore + (bossHp > 0 ? bossHp * BOSS_HIT_POINTS + BOSS_DEFEAT_POINTS + fruitRain : 0);
}
