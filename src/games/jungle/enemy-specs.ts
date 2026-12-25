// 정글 모험 적 종류 (19-3a: 4종, 2026-12-25). 무엇으로 잡을 수 있는지는 SPEC.md 3번 표
// 19-3c1: 앵무새 (높은 곳을 오가며 씨앗을 뱉는다. 밟기·구르기·코코넛 모두 잡힘)
export type EnemyKind = 'mole' | 'frog' | 'beetle' | 'wasp' | 'parrot';

export type EnemySpec = {
  width: number;
  height: number;
  // 걷는 빠르기 (0이면 제자리)
  speed: number;
  // 밟아서 잡을 수 있는지 (false면 밟으면 다친다)
  stompable: boolean;
  // 구르기로 잡을 수 있는지 (false면 구르다 닿으면 다친다)
  rollable: boolean;
  // 단단한 투구: 힘센 곰만 밟아 잡는다 (19-3b 날다람쥐는 튕겨 나감)
  armored: boolean;
  // 하늘을 난다 (땅에 붙지 않음)
  flying: boolean;
};

export const ENEMY_SPECS: Record<EnemyKind, EnemySpec> = {
  mole: { width: 24, height: 20, speed: 40, stompable: true, rollable: true, armored: false, flying: false },
  frog: { width: 22, height: 18, speed: 0, stompable: true, rollable: true, armored: false, flying: false },
  beetle: { width: 28, height: 20, speed: 30, stompable: true, rollable: true, armored: true, flying: false },
  wasp: { width: 22, height: 18, speed: 0, stompable: false, rollable: false, armored: false, flying: true },
  parrot: { width: 24, height: 20, speed: 45, stompable: true, rollable: true, armored: false, flying: true },
};

// 개구리: 이 간격으로 이 빠르기로 뛰어오른다
export const FROG_HOP_INTERVAL = 1.3;
export const FROG_HOP_SPEED = 520;
// 말벌: 제자리에서 위아래(또는 좌우)로 이만큼, 이 빠르기로 오간다
export const WASP_SWAY = 26;
export const WASP_SWAY_SPEED = 2.2;
// 앵무새: 이 간격으로, 주인공이 이 거리 안에 있으면 씨앗을 뱉는다 (씨앗 빠르기, 사라지는 시간)
export const PARROT_SPIT_INTERVAL = 2.2;
export const PARROT_SPIT_RANGE = 230;
export const SEED_SPEED = 150;
export const SEED_LIFE = 3;
export const SEED_RADIUS = 4;
// 쓰러진 적이 날아가 사라지는 시간
export const ENEMY_DEFEAT_SECONDS = 0.6;
