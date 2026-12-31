// 탈 것 동물 친구 (19-3b, 2026-12-25 사용자 결정: 멧돼지 + 캥거루)
// 멧돼지: 부딪히기만 해도 땅 적을 잡는다(투구 포함). 🌀 = 돌진
// 캥거루: 점프가 약 1.5배 높고, 밟으면 투구 쓴 적도 잡는다
// 둘 다 위에서 밟으면 말벌도 잡는다 (2027-01-01). 맞으면 친구만 도망가고(주인공은 안 다침), 다시 밟아 올라탈 수 있다

// 공작새 (2027-01-01): 공중에서 ⤴를 톡톡 누를 때마다 떠오른다. 횟수 제한 없음 (사용자 결정)

export type RideKind = 'boar' | 'kangaroo' | 'peacock';

export type RideSpec = {
  walkSpeed: number;
  jumpSpeed: number;
  // 걸어서 부딪혀도 땅 적을 잡는지
  rams: boolean;
};

export const RIDE_SPECS: Record<RideKind, RideSpec> = {
  boar: { walkSpeed: 170, jumpSpeed: 600, rams: true },
  kangaroo: { walkSpeed: 160, jumpSpeed: 785, rams: false },
  peacock: { walkSpeed: 165, jumpSpeed: 600, rams: false },
};

// 탔을 때 몸 크기 (동물 + 주인공)
export const RIDE_WIDTH = 34;
export const RIDE_HEIGHT = 42;
// 동물 등 높이 (주인공이 앉는 자리, 발에서 위로)
export const RIDE_SEAT = 20;
// 멧돼지 돌진
export const CHARGE_SECONDS = 0.6;
export const CHARGE_SPEED = 330;
export const CHARGE_COOLDOWN = 0.35;
// 공작새 날갯짓: 한 번 톡에 떠오르는 빠르기(약 29 높이), 날개를 퍼덕이는 그림 시간
export const FLAP_SPEED = 340;
export const FLAP_SECONDS = 0.26;
// 떨어지는 가장 빠른 빠르기: 그냥, ⤴를 누르고 있을 때
export const PEACOCK_FALL_SPEED = 320;
export const PEACOCK_GLIDE_SPEED = 110;
// 화면 위로 날아가 버리지 않게, 보이는 위 끝에서 이만큼 아래까지만 오른다
export const FLAP_TOP_MARGIN = 44;
// 맞아서 내린 뒤 친구가 앞으로 달아나는 시간·빠르기, 주인공 무적
export const ANIMAL_FLEE_SECONDS = 0.7;
export const ANIMAL_FLEE_SPEED = 170;
export const RIDE_LOST_INVINCIBLE = 1.0;
// 서 있는 친구 몸 크기
export const ANIMAL_WIDTH = 32;
export const ANIMAL_HEIGHT = 24;
