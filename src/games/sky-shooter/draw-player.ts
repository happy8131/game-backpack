import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, strokeCircle, type DrawContext } from '../action/drawing';
import { drawSprite, fitSprite } from '../action/sprites';
import { PLAYER_BULLET_OFFSET_X, PLAYER_SIZE, SIDE_BULLET_OFFSET_X, SPECIAL_INVINCIBLE_SECONDS } from './physics';
import type { SkyShooterWorld } from './world';

// 내 비행기 그리기: 그림(못 불러왔으면 도형: 날개, 몸통, 조종석, 꼬리 불꽃), 총구 불꽃(공격 단계만큼), 필살기 보호막.
// 위쪽을 향한다.

// 그림을 그릴 상자 (판정 크기 PLAYER_SIZE보다 조금 크게, 비율은 그림 그대로)
const SPRITE_BOX = { width: 46, height: 52 };

const COLORS = {
  body: '#3c87f7',
  wing: '#2a5fb0',
  cockpit: '#bfe6ff',
  flame: '#ffb224',
  flameCore: '#fff3c4',
  muzzle: '#fff3c4',
  guard: '#ffe066',
  guardOuter: '#ffffff',
};

// 도형 비행기 (그림을 아직 못 불러왔을 때)
function drawPlayerShape(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const { x, y } = world.player;
  // 꼬리 불꽃이 흔들린다
  const flame = 8 + Math.abs(Math.sin(world.time * 30)) * 7;
  fillPolygon(ctx, [[x - 6, y + 15], [x + 6, y + 15], [x, y + 15 + flame]], COLORS.flame);
  fillPolygon(ctx, [[x - 3, y + 15], [x + 3, y + 15], [x, y + 15 + flame * 0.6]], COLORS.flameCore);

  // 큰 날개와 꼬리 날개
  fillPolygon(
    ctx,
    [[x, y - 8], [x + 18, y + 8], [x + 18, y + 13], [x, y + 7], [x - 18, y + 13], [x - 18, y + 8]],
    COLORS.wing
  );
  fillPolygon(ctx, [[x, y + 8], [x + 9, y + 17], [x - 9, y + 17]], COLORS.wing);

  // 몸통과 조종석
  fillBox(ctx, { x: x - 6, y: y - 20, width: 12, height: 36 }, COLORS.body, 6);
  fillCircle(ctx, { x, y: y - 8, radius: 4 }, COLORS.cockpit);
}

// 그림 비행기: 꼬리 불꽃이 흔들려 보이도록 그림 아래에 불꽃을 하나 더 깐다
function drawPlayerSprite(ctx: DrawContext, world: SkyShooterWorld, image: SkImage): void {
  'worklet';
  const { x, y } = world.player;
  const { width, height } = fitSprite(image, SPRITE_BOX.width, SPRITE_BOX.height);
  const tail = y + height * 0.3;
  const flame = 5 + Math.abs(Math.sin(world.time * 30)) * 6;
  fillPolygon(ctx, [[x - 4, tail], [x + 4, tail], [x, tail + flame + 8]], COLORS.flame);
  drawSprite(ctx, image, x, y, width, height);
}

export function drawPlayer(ctx: DrawContext, world: SkyShooterWorld, image: SkImage | null): void {
  'worklet';
  // 격추되면 그리지 않는다 (폭발 조각만 남음)
  if (world.phase === 'failed') return;
  // 맞은 뒤 무적 동안 깜빡인다 (필살기 무적은 깜빡이지 않고 보호막을 두른다)
  const guarded = world.specialGuard > 0;
  if (!guarded && world.invincible > 0 && Math.floor(world.invincible * 12) % 2 === 0) return;

  const { x, y } = world.player;
  if (image) drawPlayerSprite(ctx, world, image);
  else drawPlayerShape(ctx, world);

  // 쏜 순간 총구가 번쩍인다 (1단계 가운데, 2단계 양쪽, 3단계 가운데와 양쪽)
  if (world.muzzle > 0 && world.phase === 'running') {
    const muzzleY = y - PLAYER_SIZE.height / 2;
    if (world.power === 2) {
      fillCircle(ctx, { x: x - PLAYER_BULLET_OFFSET_X, y: muzzleY, radius: 5 }, COLORS.muzzle);
      fillCircle(ctx, { x: x + PLAYER_BULLET_OFFSET_X, y: muzzleY, radius: 5 }, COLORS.muzzle);
    } else {
      fillCircle(ctx, { x, y: muzzleY - 2, radius: 5 }, COLORS.muzzle);
      if (world.power >= 3) {
        fillCircle(ctx, { x: x - SIDE_BULLET_OFFSET_X, y: muzzleY, radius: 4 }, COLORS.muzzle);
        fillCircle(ctx, { x: x + SIDE_BULLET_OFFSET_X, y: muzzleY, radius: 4 }, COLORS.muzzle);
      }
    }
  }

  // 필살기 보호막: 끝나 갈수록 옅어지는 두 겹 고리
  if (guarded) {
    const alpha = Math.min(1, world.specialGuard / SPECIAL_INVINCIBLE_SECONDS + 0.25);
    const pulse = Math.sin(world.time * 12) * 2;
    strokeCircle(ctx, { x, y, radius: 28 + pulse }, COLORS.guard, 3, alpha);
    strokeCircle(ctx, { x, y, radius: 33 + pulse }, COLORS.guardOuter, 2, alpha * 0.6);
  }
}
