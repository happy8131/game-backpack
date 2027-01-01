// 두 주인공 수치 (19-3b, 2026-12-25). 참고 게임처럼 힘센 쪽과 날렵한 쪽으로 나눈다
// 곰: 느리고 묵직, 투구 쓴 적도 밟아 잡음, 코코넛을 머리 위로 들고 멀리 던짐
// 날다람쥐: 빠름, 투구 쓴 적은 밟으면 튕기기만 함, 코코넛을 몸 앞에 들어 방패로, 떨어질 때 ⤴를 누르고 있으면 활강

export type HeroKind = 'bear' | 'squirrel';

export type HeroSpec = {
  walkSpeed: number;
  rollSpeed: number;
  throwSpeedX: number;
  // 투구 쓴 적을 밟아 잡을 수 있는지
  heavy: boolean;
  // 코코넛을 머리 위로 드는지 (아니면 몸 앞)
  carryOverhead: boolean;
  glide: boolean;
  // 누르는 시간만큼 점프 높이가 달라지는지 (2027-01-01 사용자 결정: 곰은 늘 같은 높이)
  holdJump: boolean;
};

export const HERO_SPECS: Record<HeroKind, HeroSpec> = {
  bear: { walkSpeed: 150, rollSpeed: 300, throwSpeedX: 380, heavy: true, carryOverhead: true, glide: false, holdJump: false },
  squirrel: { walkSpeed: 185, rollSpeed: 340, throwSpeedX: 300, heavy: false, carryOverhead: false, glide: true, holdJump: true },
};

// 활강: 떨어지는 빠르기를 이만큼으로 묶는다
export const GLIDE_FALL_SPEED = 110;
// 날다람쥐가 몸 앞에 드는 코코넛 위치 (발 가운데에서 앞으로, 발에서 위로)
export const FRONT_CARRY_X = 15;
export const FRONT_CARRY_Y = 14;
// 쇠통을 든 자리: 날다람쥐가 안은 통, 곰이 머리 위로 든 통의 뚜껑 가운데 (그림과 맞춤)
export const BARREL_CARRY_X = 12;
export const BARREL_CARRY_Y = 17.5;
export const BARREL_LIFT = 21;
// 짝이 따라오는 늦음 (프레임 수, 60프레임 기준 약 0.25초)
export const TRAIL_LENGTH = 15;

export function otherHero(kind: HeroKind): HeroKind {
  'worklet';
  return kind === 'bear' ? 'squirrel' : 'bear';
}
