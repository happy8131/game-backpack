// 정글 모험 적 종류 (19-3a: 4종, 2026-12-25). 무엇으로 잡을 수 있는지는 SPEC.md 3번 표
// 19-3c1: 앵무새 (높은 곳을 오가며 씨앗을 뱉는다. 밟기·구르기·코코넛 모두 잡힘)
// 19-3c2: 박쥐 (천장에 매달려 있다가 덮쳐 내려옴), 천산갑 (가까이 오면 몸을 말고 굴러 돌진, 말았을 때는 코코넛으로만)
// 2027-01-01 (동굴 6): 뱀 (기어 다니다 앞쪽 가까이 오면 움츠렸다가 낮게 뛰어듦), 도마뱀 (계단을 폴짝폴짝 뛰어 오간다)
// 19-3c3: 거북 (가까이 오면 앞으로 콱 문다, 구르면 다침)
// 2027-01-02 (동굴 7): 천산갑 파수꾼 (절대 못 잡음, STOP 통으로 재운다. guard.ts), 입 큰 도롱뇽 (기어 다님, 다 잡힘)
export type EnemyKind = 'mole' | 'frog' | 'beetle' | 'wasp' | 'parrot' | 'bat' | 'pangolin' | 'turtle' | 'snake' | 'lizard' | 'guard' | 'newt';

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
  bat: { width: 26, height: 16, speed: 0, stompable: true, rollable: true, armored: false, flying: true },
  pangolin: { width: 30, height: 20, speed: 35, stompable: true, rollable: true, armored: false, flying: false },
  turtle: { width: 30, height: 20, speed: 28, stompable: true, rollable: false, armored: false, flying: false },
  snake: { width: 32, height: 14, speed: 42, stompable: true, rollable: true, armored: false, flying: false },
  lizard: { width: 24, height: 24, speed: 0, stompable: true, rollable: true, armored: false, flying: false },
  guard: { width: 28, height: 50, speed: 75, stompable: false, rollable: false, armored: false, flying: false },
  newt: { width: 34, height: 15, speed: 34, stompable: true, rollable: true, armored: false, flying: false },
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
// 박쥐: 주인공이 이 거리 안에 오면 덮쳐 내려오고(이 시간 동안 활 모양으로), 다시 올라가 쉰다
export const BAT_TRIGGER_RANGE = 150;
export const BAT_SWOOP_SECONDS = 1.3;
// 덮치기 전에 날개를 펴고 퍼덕이는 시간 (미리 알려 주기)
export const BAT_WAKE_SECONDS = 0.4;
// 덮치는 가장 빠른 빠르기
export const BAT_SWOOP_SPEED = 220;
export const BAT_REST_SECONDS = 1.4;
// 천산갑: 앞쪽 이 거리 안에 오면 몸을 말고 이 빠르기로 굴러온다
export const PANGOLIN_TRIGGER_RANGE = 160;
export const PANGOLIN_CURL_SECONDS = 1.6;
export const PANGOLIN_ROLL_SPEED = 220;
export const PANGOLIN_REST_SECONDS = 1.2;
// 거북: 앞쪽 이 거리 안에 오면 이 시간 동안 목을 내밀어 문다 (몸 상자가 앞으로 길어짐)
export const TURTLE_BITE_RANGE = 40;
export const TURTLE_BITE_SECONDS = 0.6;
export const TURTLE_BITE_REACH = 16;
export const TURTLE_REST_SECONDS = 1.4;
// 뱀: 앞쪽 이 거리 안에 오면 이 시간 동안 움츠렸다가(미리 알려 주기) 낮고 길게 뛰어든다
export const SNAKE_TRIGGER_RANGE = 95;
export const SNAKE_COIL_SECONDS = 0.5;
export const SNAKE_LEAP_SPEED_X = 155;
export const SNAKE_LEAP_SPEED_Y = 270;
export const SNAKE_GRAVITY = 980;
export const SNAKE_REST_SECONDS = 1.1;
// 도마뱀: 이 시간 웅크렸다가 뛴다 (한 번에 앞으로 약 80, 높이 약 85)
export const LIZARD_CROUCH_SECONDS = 0.35;
export const LIZARD_SPEED_X = 115;
export const LIZARD_SPEED_Y = 490;
export const LIZARD_GRAVITY = 1400;
// 쓰러진 적이 날아가 사라지는 시간
export const ENEMY_DEFEAT_SECONDS = 0.6;
