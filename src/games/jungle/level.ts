import type { EnemyKind } from './enemy-specs';
import { FRUIT_BUNCH_VALUE } from './physics';
import type { RideKind } from './ride-specs';

// 손으로 짠 코스 자료 (levels/*.ts). x는 코스 왼쪽 끝부터, y는 위에서 아래로 (GROUND_Y = 보통 땅 높이)
// wall: 깨지는 벽이 땅 조각으로 들어간 것 (세계를 만들 때 붙임, 그 벽 번호)
// ice: 미끄러운 얼음 땅 (19-3c4, 손을 떼도 미끄러지고 방향 바꾸기가 느림)
export type GroundPiece = { x: number; width: number; top: number; wall?: number; ice?: boolean };
// 발판: 아래에서 뛰어 올라 통과하고 위에 설 수 있다
export type PlatformPiece = { x: number; y: number; width: number };
// 적: 걷는 적은 minX~maxX 사이를 오간다 (없으면 놓인 땅 조각 끝까지). 말벌은 axis 방향으로 흔들린다
export type EnemyPlacement = {
  kind: EnemyKind;
  x: number;
  // 땅 적: 발 높이 (없으면 그 자리 땅 높이). 말벌: 가운데 높이
  y?: number;
  minX?: number;
  maxX?: number;
  axis?: 'vertical' | 'horizontal';
};

// 상자: 짝 상자(혼자일 때 깨면 짝이 나옴), 동물 상자(위에서 밟아 깨면 그 동물을 탐). 땅 위에 놓인다
// 19-3c2: 반딧불 상자 (밟아 깨면 반딧불 친구가 따라다니며 어두운 판을 넓게 비추고, 한 번 대신 맞아 준다)
export type BoxPlacement = { kind: 'partner' | RideKind | 'firefly'; x: number; y?: number };
// 대나무 대포: 가운데 자리. angle은 도(0 = 오른쪽, -90 = 위). 도는 대포는 speed(초당 도)로 돈다
export type CannonPlacement =
  | { kind: 'auto'; x: number; y: number; angle: number }
  | { kind: 'rotate'; x: number; y: number; angle: number; speed: number };
// 덩굴: 매달린 자리(x, y)와 길이. phase로 흔들림 시작을 어긋나게
export type VinePlacement = { x: number; y: number; length: number; phase?: number };

// 깨지는 벽 (19-3c1): 땅 위에 선 바위 덩어리. 뛰어넘거나 올라설 수 있고, 던진 코코넛·멧돼지 돌진·대포로 날아가며 부순다.
// bonus가 있으면 부순 자리에 그 보너스 방 입구가 나온다. gate는 보스를 이기면 열리는 문 (부술 수 없음)
export type WallPlacement = { x: number; width?: number; height: number; bonus?: number; gate?: boolean };
// 보너스 방: 결승 뒤(코스 밖) x에 화면 하나 폭으로 따로 둔다. 방의 땅·과일·풍선은 코스 자료 ground·fruits·balloons에 같이 적는다
export type BonusRoomPlacement = { x: number; seconds: number };
// 보스 (월드 5번째 스테이지): minX~maxX 안에서 싸운다
export type BossPlacement = { kind: 'mole' | 'bat' | 'turtle' | 'queen'; minX: number; maxX: number };
// 떠내려가는 통나무 (19-3c3): 물 위를 from에서 to로 speed만큼 흘러가고, to를 지나면 from에서 다시 나온다 (강둑 땅 밑에서 나와 밑으로 들어감)
export type LogPlacement = { x: number; from: number; to: number; speed: number; width?: number };
// 솟구치는 물기둥 (19-3c3): 물속에 있다가 솟아올라(top까지) 잠시 머물고 다시 내려간다. 다 솟을 때 위에 선 주인공을 높이 띄운다
export type SpoutPlacement = { x: number; top: number; phase?: number; width?: number };
// 굴러가는 바위 (19-3c2): x에 서 있다가 위에 올라타면(또는 trigger가 있으면 주인공이 그곳을 지나면) 오른쪽으로 굴러간다.
// 올라탄 동안은 무적, 닿은 적은 잡는다
export type BoulderPlacement = { x: number; trigger?: number };
// 가시 덩굴 공 (19-3c4, 무적: 무엇으로도 못 잡고 닿으면 다침)
// path: (x, y) ↔ (toX, toY) 사이를 speed로 오간다 (y는 공 가운데). roll: x 땅 위에서 interval초마다 생겨나 왼쪽으로 굴러 내려온다
export type ThornPlacement =
  | { kind: 'path'; x: number; y: number; toX: number; toY: number; speed: number }
  | { kind: 'roll'; x: number; interval: number; speed?: number };
// 굴러오는 큰 눈덩이 (19-3c4): 주인공이 trigger를 지나면 x에서 생겨 커지며 왼쪽으로 굴러온다. 뛰어넘거나 코코넛·멧돼지로 부순다
export type SnowballPlacement = { x: number; trigger: number };
// 코스 겉모습: 정글(밝은 숲) / 동굴(어두운 바위)
export type LevelTheme = 'jungle' | 'cave' | 'waterfall' | 'snow';

export type BalloonKind = 'red' | 'green' | 'blue';
export type BalloonPlacement = { kind: BalloonKind; x: number; y: number };

export type JungleLevel = {
  length: number;
  ground: readonly GroundPiece[];
  platforms: readonly PlatformPiece[];
  enemies: readonly EnemyPlacement[];
  // 놓여 있는 코코넛 (x만, 땅 위에 놓인다. y가 있으면 그 발판 위)
  coconuts: readonly { x: number; y?: number }[];
  // value가 있으면 큰 송이 (과일 FRUIT_BUNCH_VALUE개로 센다)
  fruits: readonly { x: number; y: number; value?: number }[];
  // 풍선 (빨강 +1, 초록 +2, 파랑 +3): 닿기 어려운 곳에
  balloons: readonly BalloonPlacement[];
  boxes: readonly BoxPlacement[];
  cannons: readonly CannonPlacement[];
  vines: readonly VinePlacement[];
  // "정글모험" 글자 조각 4개 (차례대로), 한 판에 다 모으면 목숨 +1
  letters?: readonly { x: number; y: number }[];
  walls?: readonly WallPlacement[];
  bonusRooms?: readonly BonusRoomPlacement[];
  boss?: BossPlacement;
  boulders?: readonly BoulderPlacement[];
  logs?: readonly LogPlacement[];
  spouts?: readonly SpoutPlacement[];
  thorns?: readonly ThornPlacement[];
  snowballs?: readonly SnowballPlacement[];
  theme?: LevelTheme;
  // 적·가시 공·눈덩이·보스가 움직이는 빠르기 배수 (없으면 1). 2026-12-28 난이도: 동굴 1.1, 폭포 1.15, 눈 산 1.2
  pace?: number;
  // 어두운 판: 주인공 둘레만 밝다 (반딧불 친구가 있으면 넓게)
  dark?: boolean;
  // 수레 판: 수레가 저절로 오른쪽으로 달리고 점프만 한다 (떨어지면 목숨 -1)
  cart?: boolean;
  // 깃발(중간 지점)과 결승 x
  checkpoints: readonly number[];
  finish: number;
  start: number;
};

// 과일 큰 송이 하나
export function fruitBunch(x: number, y: number): { x: number; y: number; value: number } {
  return { x, y, value: FRUIT_BUNCH_VALUE };
}

// 같은 높이로 x부터 일정 간격으로 과일 줄을 만든다 (코스 자료를 짧게 쓰려고)
export function fruitRow(x: number, y: number, count: number, gap = 22): { x: number; y: number }[] {
  return Array.from({ length: count }, (_, index) => ({ x: x + index * gap, y }));
}

// 점프 포물선 모양 과일 줄
export function fruitArc(x: number, y: number, count: number, width: number, height: number): { x: number; y: number }[] {
  return Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : index / (count - 1);
    return { x: x + t * width, y: y - 4 * height * t * (1 - t) };
  });
}
