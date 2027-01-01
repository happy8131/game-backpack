import type { EnemyKind } from './enemy-specs';
import { FRUIT_BUNCH_VALUE } from './physics';
import type { RideKind } from './ride-specs';

// 손으로 짠 코스 자료 (levels/*.ts). x는 코스 왼쪽 끝부터, y는 위에서 아래로 (GROUND_Y = 보통 땅 높이)
// wall: 깨지는 벽이 땅 조각으로 들어간 것 (세계를 만들 때 붙임, 그 벽 번호)
// end: 비탈의 오른쪽 끝 높이 (왼쪽 끝은 top). joinL·joinR: 비탈과 높이가 이어진 쪽 (세계를 만들 때 붙임)
// ice: 미끄러운 얼음 땅 (19-3c4, 손을 떼도 미끄러지고 방향 바꾸기가 느림)
export type GroundPiece = { x: number; width: number; top: number; wall?: number; ice?: boolean; end?: number; joinL?: boolean; joinR?: boolean };
// 발판: 아래에서 뛰어 올라 통과하고 위에 설 수 있다
// look: 그림만 다르다. earth = 돌기둥이 받치는 위층 흙길, palm = 야자수 꼭대기, ledge = 굴의 돌 발판, hidden = 안 그림(통나무집 마루 등), 없으면 나무판
export type PlatformLook = 'plank' | 'earth' | 'palm' | 'hidden' | 'ledge';
export type PlatformPiece = { x: number; y: number; width: number; look?: PlatformLook };
// 적: 걷는 적은 minX~maxX 사이를 오간다 (없으면 놓인 땅 조각 끝까지). 말벌은 axis 방향으로 흔들린다
export type EnemyPlacement = {
  kind: EnemyKind;
  x: number;
  // 땅 적: 발 높이 (없으면 그 자리 땅 높이). 말벌: 가운데 높이
  y?: number;
  minX?: number;
  maxX?: number;
  axis?: 'vertical' | 'horizontal';
  // 떠다니는 바위섬에 선 파수꾼: isles의 번호 (x는 그 섬을 따른다)
  isle?: number;
  // 박쥐: 종유석 끝에 매달려 있다가 덮친 뒤 제자리로 돌아온다
  roost?: boolean;
};

// 상자: 짝 상자(혼자일 때 깨면 짝이 나옴), 동물 상자(위에서 밟아 깨면 그 동물을 탐). 땅 위에 놓인다
// 19-3c2: 반딧불 상자 (밟아 깨면 반딧불 친구가 따라다니며 어두운 판을 넓게 비추고, 한 번 대신 맞아 준다)
export type BoxPlacement = { kind: 'partner' | RideKind | 'firefly'; x: number; y?: number };
// 대나무 대포: 가운데 자리. angle은 도(0 = 오른쪽, -90 = 위). 도는 대포는 speed(초당 도)로 돈다
export type CannonPlacement =
  // look barrel = 금빛 발바닥 대포통 (비밀의 방). room이 있으면 쏘아 올려 그 방으로 보내고 returnX·returnY로 돌아온다.
  // shots = 들어갈 때마다 차례로 쏘는 방향(도). 다음 방향으로 스스로 돈다 (angle은 처음 기다리는 방향)
  | { kind: 'auto'; x: number; y: number; angle: number; look?: 'barrel'; room?: number; returnX?: number; returnY?: number; shots?: readonly number[] }
  | { kind: 'rotate'; x: number; y: number; angle: number; speed: number };
// 덩굴: 매달린 자리(x, y)와 길이. phase로 흔들림 시작을 어긋나게
export type VinePlacement = { x: number; y: number; length: number; phase?: number };

// 매달려 오르내리는 것 (2026-12-31): trunk = 가는 기둥, tree = 큰 나무, rope = 줄 (toX·speed가 있으면 매달린 동안 저절로 감)
// top = 꼭대기(기둥은 올라서는 높이), bottom = 아래 끝
export type ClimbPlacement = { kind: 'trunk' | 'tree' | 'rope'; x: number; top: number; bottom: number; toX?: number; speed?: number };
// 비밀의 방 문: 앞에서 위로 밀면 bonusRooms[room]으로. y는 문 아래(서는 높이, 없으면 땅)
export type DoorLook = 'cabin' | 'rock' | 'cave' | 'tree';
export type DoorPlacement = { x: number; y?: number; room: number; look: DoorLook };
// 금빛 동물 조각상: y는 받침 아래 높이
export type StatueKind = 'boar' | 'kangaroo';
export type StatuePlacement = { kind: StatueKind; x: number; y: number };
// 도트 배경 분위기 (정글 월드 1~5). nightFrom이 있으면 그 x부터 비 오는 밤으로 바뀐다
// amber = 동굴 월드 6스테이지의 호박빛 동굴, mine = 7스테이지의 불 꺼진 광산 (빛은 draw-mine-light.ts)
export type SceneMood = 'day' | 'gold' | 'forest' | 'dusk' | 'lair' | 'amber' | 'mine';

// 깨지는 벽 (19-3c1): 땅 위에 선 바위 덩어리. 뛰어넘거나 올라설 수 있고, 던진 코코넛·멧돼지 돌진·대포로 날아가며 부순다.
// bonus가 있으면 부순 자리에 그 보너스 방 입구가 나온다. gate는 보스를 이기면 열리는 문 (부술 수 없음), enter까지 있으면 싸움이 시작될 때 등 뒤에서 닫히는 문
// cliff: 계단식 절벽의 옆면(x = 절벽 앞면). 절벽은 그대로 막혀 있고, 부수면 옆면에 굴 입구가 뚫린다
export type WallPlacement = { x: number; width?: number; height: number; bonus?: number; gate?: boolean; cliff?: boolean; enter?: boolean };

// 굴 장식 (그림만): 대장 간판, 과일 더미. y는 그림 아래쪽
export type PropPlacement = { kind: 'sign' | 'pile'; x: number; y: number };
// 보너스 방: 결승 뒤(코스 밖) x에 화면 하나 폭으로 따로 둔다. 방의 땅·과일·풍선은 코스 자료 ground·fruits·balloons에 같이 적는다
// exit가 있으면 시간 제한 없이 그 자리(방 왼쪽에서부터)의 출구 굴로 걸어 나가는 긴 방 (2027-01-01). width는 방 폭, start는 들어와 서는 자리.
// ceiling이 있으면 위로도 따라가고, pit은 떨어져도 밖으로 나올 뿐인 낭떠러지.
// dark면 어둡게, pillars는 화면 앞을 지나가는 돌기둥 (방 왼쪽에서부터).
// blast가 있으면 출구로 나올 때 코스의 그 절벽 옆면(x)을 뚫고 날아간다 (room-blast.ts). drop이 있으면 나올 때 그 자리 공중에서 떨어져 내려선다.
// follow면 화면이 주인공을 가운데에 두고 바짝 따라간다 (통이 쏘는 대로)
export type BonusRoomPlacement = { x: number; seconds?: number; exit?: number; width?: number; start?: number; ceiling?: number; follow?: boolean; pit?: { from: number; to: number }; dark?: boolean; pillars?: readonly number[]; blast?: { x: number; y: number; vx: number; vy: number }; drop?: { x: number; y: number } };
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
// 고무 타이어 (2027-01-01): 밟으면 살짝, 점프를 누르면 높이 튄다. y는 바닥 높이 (없으면 땅)
// isle이 있으면 떠 있는 바위섬에 얹힌 타이어: 처음 밟으면 to까지 speed로 움직인다 (y는 섬 윗면)
// 떠서 움직이는 작은 바위섬 (2027-01-02 동굴 7): 가운데 (x, y=윗면)에서 dx·dy만큼 부드럽게 오간다. seconds = 한 번 왕복, phase = 시작 어긋남(0~1)
export type IslePlacement = { x: number; y: number; dx?: number; dy?: number; seconds: number; phase?: number };
export type TirePlacement = { x: number; y?: number; isle?: { to: number; speed: number } };
// 낮은 천장: 위에서 bottom까지 내려온 바위. 머리와 옆을 막는다
export type RoofPiece = { x: number; width: number; bottom: number };
// 불 꺼진 광산 (2027-01-02 동굴 7). switches: 매달린 GO/STOP 통의 가운데, lanterns: 늘 켜진 등불의 가운데, lamps: 천장 등의 갓,
// backs: 땅에 세운 뒤쪽 구조물, lights: 먼 불빛
export type MineBack = 'fence-1' | 'fence-2' | 'fence-3' | 'tin' | 'props-0' | 'props-1' | 'props-2';
export type MinePlacement = {
  switches: readonly { x: number; y: number }[];
  lanterns: readonly { x: number; y: number }[];
  lamps: readonly { x: number; y: number }[];
  backs: readonly { look: MineBack; x: number }[];
  lights: readonly { x: number; y: number }[];
};
// 코스 겉모습: 정글(밝은 숲) / 동굴(어두운 바위)
export type LevelTheme = 'jungle' | 'cave' | 'waterfall' | 'snow';

export type BalloonKind = 'red' | 'green' | 'blue';
export type BalloonPlacement = { kind: BalloonKind; x: number; y: number };

export type JungleLevel = {
  length: number;
  ground: readonly GroundPiece[];
  platforms: readonly PlatformPiece[];
  enemies: readonly EnemyPlacement[];
  // 놓여 있는 통 (x만, 땅 위에 놓인다. y가 있으면 그 발판 위).
  coconuts: readonly { x: number; y?: number }[];
  // 던지는 통이 쇠통인 코스 (없으면 나무통, 2027-01-01)
  ironBarrels?: boolean;
  // value가 있으면 큰 송이 (과일 FRUIT_BUNCH_VALUE개로 센다)
  fruits: readonly { x: number; y: number; value?: number }[];
  // 풍선 (빨강 +1, 초록 +2, 파랑 +3): 닿기 어려운 곳에
  balloons: readonly BalloonPlacement[];
  boxes: readonly BoxPlacement[];
  cannons: readonly CannonPlacement[];
  // 이 안에 있으면 화면이 왼쪽을 shift만큼 더 비춘다 (왼쪽에 숨은 것을 보여 주기)
  lookBacks?: readonly { from: number; to: number; y: number; shift: number }[];
  vines: readonly VinePlacement[];
  // "정글모험" 글자 조각 4개 (차례대로), 한 판에 다 모으면 목숨 +1
  letters?: readonly { x: number; y: number }[];
  walls?: readonly WallPlacement[];
  // 보스 싸움터 천장에서 떨어지는 종유석 x, 굴 장식
  stalactites?: readonly number[];
  props?: readonly PropPlacement[];
  bonusRooms?: readonly BonusRoomPlacement[];
  boss?: BossPlacement;
  boulders?: readonly BoulderPlacement[];
  logs?: readonly LogPlacement[];
  spouts?: readonly SpoutPlacement[];
  thorns?: readonly ThornPlacement[];
  snowballs?: readonly SnowballPlacement[];
  tires?: readonly TirePlacement[];
  isles?: readonly IslePlacement[];
  roofs?: readonly RoofPiece[];
  // 화면 앞을 지나가는 어두운 돌기둥 x (그림만. 적·구덩이·타이어 앞에는 두지 않는다)
  frontPillars?: readonly number[];
  mine?: MinePlacement;
  theme?: LevelTheme;
  // 적·가시 공·눈덩이·보스가 움직이는 빠르기 배수 (없으면 1). 2026-12-28 난이도: 동굴 1.1, 폭포 1.15, 눈 산 1.2
  pace?: number;
  // 어두운 판: 주인공 둘레만 밝다 (반딧불 친구가 있으면 넓게)
  dark?: boolean;
  // 수레 판: 수레가 저절로 오른쪽으로 달리고 점프만 한다 (떨어지면 목숨 -1)
  cart?: boolean;
  climbs?: readonly ClimbPlacement[];
  doors?: readonly DoorPlacement[];
  statues?: readonly StatuePlacement[];
  scene?: SceneMood;
  nightFrom?: number;
  // 화면이 위로 따라갈 수 있는 끝 (음수, 없으면 위아래로 안 움직임)
  ceiling?: number;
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

// 길 한 줄을 차례대로 잇는다: flat 평평하게, slope 높이 to까지 비탈로, gap 구덩이(다음 높이 to), step 높이만 바꿈(턱)
export type RoadStep = { flat: number } | { slope: number; to: number } | { gap: number; to?: number } | { step: number };

export function road(startX: number, startTop: number, steps: readonly RoadStep[]): GroundPiece[] {
  const pieces: GroundPiece[] = [];
  let x = startX;
  let top = startTop;
  for (const item of steps) {
    if ('flat' in item) {
      pieces.push({ x, width: item.flat, top });
      x += item.flat;
    } else if ('slope' in item) {
      pieces.push({ x, width: item.slope, top, end: item.to });
      x += item.slope;
      top = item.to;
    } else if ('gap' in item) {
      x += item.gap;
      top = item.to ?? top;
    } else top = item.step;
  }
  return pieces;
}

// 비밀의 방 땅: 양옆 높은 벽과 바닥 (화면 하나 폭 340)
export function roomGround(x: number): GroundPiece[] {
  return [
    { x: x - 30, width: 30, top: -300 },
    { x, width: 340, top: 215 },
    { x: x + 340, width: 30, top: -300 },
  ];
}
