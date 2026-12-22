// 테니스 세계 크기와 움직임 값 (2026-12-21, 19-2a). 좌표는 게임 세계 단위, 위에서 내려다본 코트.
// 내 선수는 아래(y가 큰 쪽), 상대는 위. 공 높이는 z (화면에서는 그림자와 떨어져 보이게 그린다)

export const TENNIS_WORLD_SIZE = { width: 360, height: 640 };

// 코트 (단식 선): 좌우 50~310, 위 끝줄 66, 아래 끝줄 594, 네트 330, 서비스 선은 네트에서 140
export const COURT = {
  left: 50,
  right: 310,
  top: 66,
  bottom: 594,
  netY: 330,
  serviceTop: 190,
  serviceBottom: 470,
  centerX: 180,
} as const;

// 네트 높이 (2026-12-23 "너무 낮은 느낌" 18 → 28): 공이 이보다 낮게 지나가면 걸린다. 치는 공은 자동으로 넉넉히 넘긴다
export const NET_HEIGHT = 28;
// 심판 (2026-12-23): 왼쪽 네트 기둥 옆 바깥 바닥에 선다. 의자 다리 끝(발)이 이 자리, 그림 높이
export const UMPIRE = { x: 12, footY: COURT.netY + 12, height: 74 } as const;
// 선에서 이만큼 안쪽에 떨어진 공은 심판이 "인!"이라고 외친다 (아슬아슬하게 들어감)
export const IN_CALL_DISTANCE = 12;
// 네트 실수 (2026-12-23 "네트에 걸리는 경우도 있어야 재밌어"): 타이밍이 이만큼 이상 어긋나면 네트에 걸릴 수 있다.
// 어긋날수록 확률이 커져 NET_CHANCE_MAX까지. 상대는 실수 중 이 비율이 네트
export const NET_MISTIME_FROM = 0.5;
export const NET_CHANCE_MAX = 0.6;
export const AI_NET_MISTAKE_SHARE = 0.35;
// 공: 중력, 튈 때 남는 위아래·앞뒤 빠르기 (코트 종류는 19-2c에서 바꾼다)
export const GRAVITY = 620;
export const BOUNCE_KEEP_Z = 0.62;
export const BOUNCE_KEEP_XY = 0.86;
export const BALL_RADIUS = 5;

// 선수: 몸 크기, 달리기 빠르기, 공에 라켓이 닿는 거리와 높이
export const PLAYER_RADIUS = 13;
export const PLAYER_SPEED = 215;
export const REACH = 32;
export const HIT_MAX_Z = 78;
// 공이 몸 앞 이만큼에 있을 때 치면 가장 정확하다
export const IDEAL_FRONT = 10;
// 치기 버튼을 조금 일찍 눌러도 이 시간 동안 기억했다가 공이 오면 친다
export const PRESS_MEMORY = 0.25;
// 휘두르기 보이는 시간 (2026-12-23 휘두르기 3장: 0.36은 늘어져 보여 0.24로)
export const SWING_TIME = 0.24;
// 휘두르기 진행(0~1)에서 '맞히는 순간' 그림이 나오는 때
export const SWING_CONTACT_AT = 0.22;

// 내 샷: 기본 빠르기, 조이스틱을 위로 밀면 더 빠르게(깊게), 아래로 당기면 느리게(짧게)
export const SHOT_SPEED = 430;
export const SHOT_SPEED_DEEP = 130;
export const SHOT_SPEED_SOFT = 170;
// 빗나감: 공이 알맞은 자리에서 REACH만큼 벗어나면 옆으로 이만큼
export const MISTIME_SPREAD = 64;

// 서브 (2026-12-22 사용자 요청: 한 번 눌러 공을 올리고, 공에 맞춰 한 번 더 눌러 친다).
// 올린 공은 0.5초에 가장 높이 올라갔다가 1초에 손으로 돌아온다 (그때까지 안 치면 다시 올린다)
export const SERVE_TOSS_TIME = 1;
// 가장 잘 맞는 순간 (공이 내려오며 동그라미를 지날 때)과 어긋남 1칸의 시간
export const SERVE_SWEET_TIME = 0.7;
export const SERVE_TIMING_WINDOW = 0.16;
export const SERVE_SPEED = 470;
// 폴트 뒤 세컨드 서브까지
export const FAULT_PAUSE = 1;
export const SERVE_OFFSET_X = 40;
// 상대가 서브를 넣기 전 기다리는 시간
export const AI_SERVE_DELAY = 0.9;

// 한 점이 끝나고 다음 서브까지
export const POINT_PAUSE = 1.4;
