import type { DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import type { JungleSpriteName, JungleSprites } from './sprites';

// 도트 한 점의 크기 (2026-12-30 도트로 바꿈). 두더지 대장(89점 = 게임 속 키 58)이 기준이고, 모든 캐릭터의 점 크기가 같다
const DOTS_PER_UNIT = 89 / 58;

// height = 그리는 높이, center = 그림 폭에서 몸 가운데 자리(0~1, 꼬리 때문에 가운데가 아님), down = 아래로 내리는 거리
export type SpritePose = { height: number; center: number; down: number };

// dots = 그림의 세로 점 수. 걷기 네 칸은 같은 틀이라 값도 같다
function pose(dots: number, center: number, down = 0): SpritePose {
  return { height: dots / DOTS_PER_UNIT, center, down };
}

export const SPRITE_POSES: Record<JungleSpriteName, SpritePose> = {
  'bear-idle': pose(55, 0.5),
  'bear-walk1': pose(56, 0.5),
  'bear-walk2': pose(56, 0.5),
  'bear-walk3': pose(56, 0.5),
  'bear-walk4': pose(56, 0.5),
  'bear-jump': pose(58, 0.5),
  'bear-fall': pose(60, 0.45),
  'bear-roll': pose(48, 0.5, 4.24),
  'bear-carry': pose(63, 0.5),
  'bear-carry1': pose(64, 0.48),
  'bear-carry2': pose(64, 0.48),
  'bear-carry3': pose(64, 0.48),
  'bear-carry4': pose(64, 0.48),
  'bear-throw': pose(60, 0.42),
  'bear-vine': pose(64, 0.44, 13.99),
  'bear-ride': pose(52, 0.42),
  'bear-down': pose(60, 0.5, 4.18),
  'squirrel-idle': pose(54, 0.66),
  'squirrel-walk1': pose(55, 0.66),
  'squirrel-walk2': pose(55, 0.66),
  'squirrel-walk3': pose(55, 0.66),
  'squirrel-walk4': pose(55, 0.66),
  'squirrel-jump': pose(62, 0.5, 3.7),
  'squirrel-fall': pose(59, 0.5),
  'squirrel-glide': pose(44, 0.6, -2.01),
  'squirrel-roll': pose(44, 0.5, 2.93),
  'squirrel-carry': pose(54, 0.55),
  'squirrel-carry1': pose(55, 0.55),
  'squirrel-carry2': pose(55, 0.55),
  'squirrel-carry3': pose(55, 0.55),
  'squirrel-carry4': pose(55, 0.55),
  'squirrel-throw': pose(57, 0.57),
  'squirrel-vine': pose(64, 0.68, 13.99),
  'squirrel-ride': pose(51, 0.68),
  'squirrel-down': pose(54, 0.55, 3.73),
  'boar-idle': pose(71, 0.5),
  'boar-run1': pose(76, 0.53),
  'boar-run2': pose(76, 0.53),
  'boar-run3': pose(76, 0.53),
  'boar-run4': pose(76, 0.53),
  'boar-jump': pose(73, 0.5),
  'boar-charge': pose(60, 0.48),
  'kangaroo-idle': pose(70, 0.52),
  'kangaroo-hop1': pose(81, 0.55),
  'kangaroo-hop2': pose(81, 0.55),
  'kangaroo-hop3': pose(81, 0.55),
  'kangaroo-hop4': pose(81, 0.55),
  'kangaroo-jump': pose(89, 0.5, 4.18),
  'peacock-idle': pose(66, 0.452),
  'peacock-run1': pose(66, 0.452),
  'peacock-run2': pose(66, 0.452),
  'peacock-run3': pose(66, 0.452),
  'peacock-run4': pose(66, 0.452),
  'peacock-flap1': pose(66, 0.452),
  'peacock-flap2': pose(66, 0.452),
  'peacock-flap3': pose(66, 0.452),
  // 적. 나는 적(말벌·앵무새·박쥐)은 y가 몸 가운데라서 down으로 맞춘다 (날갯짓 두 칸의 얼굴 자리가 같게)
  'mole-idle': pose(41, 0.5),
  'mole-walk1': pose(42, 0.5),
  'mole-walk2': pose(42, 0.5),
  'mole-walk3': pose(42, 0.5),
  'mole-walk4': pose(42, 0.5),
  'frog-idle': pose(38, 0.5),
  'frog-jump': pose(53, 0.62, 4.89),
  'beetle-idle': pose(43, 0.5),
  'beetle-walk1': pose(44, 0.49),
  'beetle-walk2': pose(44, 0.49),
  'beetle-walk3': pose(44, 0.49),
  'beetle-walk4': pose(44, 0.49),
  'wasp-fly1': pose(42, 0.56, 11.69),
  'wasp-fly2': pose(35, 0.56, 11.69),
  'parrot-fly1': pose(47, 0.66, 7.31),
  'parrot-fly2': pose(38, 0.62, 16.57),
  'parrot-spit': pose(50, 0.66, 8.91),
  'bat-fly1': pose(49, 0.66, 9.97),
  'bat-fly2': pose(47, 0.72, 17.72),
  'bat-hang': pose(39, 0.49, 15.79),
  'pangolin-idle': pose(34, 0.55),
  'pangolin-walk1': pose(35, 0.55),
  'pangolin-walk2': pose(35, 0.55),
  'pangolin-walk3': pose(35, 0.55),
  'pangolin-walk4': pose(35, 0.55),
  'pangolin-ball': pose(37, 0.5),
  'turtle-idle': pose(40, 0.48),
  'turtle-walk1': pose(41, 0.52),
  'turtle-walk2': pose(41, 0.52),
  'turtle-walk3': pose(41, 0.52),
  'turtle-walk4': pose(41, 0.52),
  'turtle-bite': pose(43, 0.45),
  'snake-walk1': pose(36, 0.5),
  'snake-walk2': pose(36, 0.5),
  'snake-walk3': pose(36, 0.5),
  'snake-walk4': pose(36, 0.5),
  'snake-coil': pose(36, 0.4, 0.65),
  'snake-leap': pose(36, 0.5),
  'lizard-crouch': pose(62, 0.44),
  'lizard-leap': pose(62, 0.46),
  'lizard-fall': pose(62, 0.46),
  'guard-walk1': pose(107, 0.5, 1.3),
  'guard-walk2': pose(107, 0.5, 0.65),
  'guard-walk3': pose(107, 0.5, 1.3),
  'guard-walk4': pose(107, 0.5, 0.65),
  'guard-doze': pose(107, 0.5, 0.65),
  'guard-curl': pose(107, 0.5, 0.65),
  'guard-ball1': pose(107, 0.5),
  'guard-ball2': pose(107, 0.5),
  'newt-walk1': pose(30, 0.5, -0.65),
  'newt-walk2': pose(30, 0.5, -0.65),
  'newt-walk3': pose(30, 0.5, -0.65),
  'newt-walk4': pose(30, 0.5, -0.65),
  // 보스. 박쥐 왕·말벌 여왕은 y가 몸 가운데라서 down으로 맞춘다
  'boss-mole-idle': pose(89, 0.5),
  'boss-mole-walk1': pose(90, 0.5),
  'boss-mole-walk2': pose(90, 0.5),
  'boss-mole-walk3': pose(90, 0.5),
  'boss-mole-walk4': pose(90, 0.5),
  'boss-mole-laugh': pose(89, 0.5),
  'boss-mole-hurt': pose(83, 0.5),
  'boss-mole-mound': pose(25, 0.5, 2.24),
  'boss-mole-bare': pose(83, 0.5),
  'boss-mole-red-idle': pose(89, 0.5),
  'boss-mole-red-walk1': pose(90, 0.5),
  'boss-mole-red-walk2': pose(90, 0.5),
  'boss-mole-red-walk3': pose(90, 0.5),
  'boss-mole-red-walk4': pose(90, 0.5),
  'boss-bat-fly1': pose(79, 0.62, 19.74),
  'boss-bat-fly2': pose(68, 0.66, 22.49),
  'boss-bat-swoop': pose(60, 0.57, 17.14),
  'boss-bat-stunned': pose(67, 0.5, 14.4),
  'boss-bat-hang': pose(83, 0.5, 27.13),
  'boss-turtle-idle': pose(85, 0.39),
  'boss-turtle-walk1': pose(86, 0.44),
  'boss-turtle-walk2': pose(86, 0.44),
  'boss-turtle-walk3': pose(86, 0.44),
  'boss-turtle-walk4': pose(86, 0.44),
  'boss-turtle-windup': pose(88, 0.46),
  'boss-turtle-bite': pose(87, 0.28),
  'boss-turtle-stuck': pose(87, 0.28),
  'boss-turtle-hurt': pose(88, 0.28),
  'boss-queen-fly1': pose(77, 0.45, 19.59),
  'boss-queen-fly2': pose(71, 0.45, 26.11),
  'boss-queen-swoop': pose(56, 0.48, 18.34),
  'boss-queen-hurt': pose(66, 0.5, 21.51),
};

// 발 가운데가 (x, y)에 오게 동작 그림을 그린다 (worklet). spin = 가운데를 축으로 도는 각도(라디안)
export function drawPoseSprite(
  ctx: DrawContext,
  sprites: JungleSprites,
  name: JungleSpriteName,
  x: number,
  y: number,
  face: number,
  spin = 0
): void {
  'worklet';
  const image = sprites[name];
  if (!image) return;
  const spec = SPRITE_POSES[name];
  const width = (spec.height * image.width()) / image.height();
  drawSprite(ctx, image, x + face * (0.5 - spec.center) * width, y + spec.down - spec.height / 2, width, spec.height, {
    flipX: face < 0,
    rotation: spin,
  });
}

// 두 칸 날갯짓에서 지금 칸 (1~2). flaps = 1초에 그림이 바뀌는 횟수
export function flapFrame(time: number, flaps: number): 1 | 2 {
  'worklet';
  return Math.floor(time * flaps) % 2 === 0 ? 1 : 2;
}

// 네 칸 걷기에서 지금 칸 (1~4). distance = 걸은 거리, stride = 한 칸에 가는 거리
export function walkFrame(distance: number, stride: number): 1 | 2 | 3 | 4 {
  'worklet';
  return ((Math.floor(Math.abs(distance) / stride) % 4) + 1) as 1 | 2 | 3 | 4;
}
