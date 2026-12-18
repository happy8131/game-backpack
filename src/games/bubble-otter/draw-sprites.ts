import type { SkImage } from '@shopify/react-native-skia';

import type { DrawContext } from '../action/drawing';
import { drawSpriteBands, type BandWave } from '../action/sprite-bands';
import { drawSprite, fitSprite } from '../action/sprites';
import type { Boss } from './boss';
import type { EnemyKind } from './enemies';
import { BUBBLE_WORLD_SIZE, COLUMNS, CRAB_HEIGHT, ITEM_SIZE, JET_HEIGHT, JET_LENGTH, ROWS, TILE, TREAT_SIZE } from './physics';
import { isBlock } from './tiles';
import type { LevelMap } from './levels';
import type { BubbleSprites } from './sprites';
import type { Otter } from './world';

// 버블 해달 그림으로 그리기 (worklet, 2026-12-18). 판정 크기는 그대로이고 그림만 조금 크게 그린다.
// 그림은 오른쪽을 보므로 dir이 -1이면 뒤집는다. 그림이 없을 때는 각 draw-*.ts가 도형으로 그린다

const ANGRY_TINT = '#ff2a2a';
const FLASH_TINT = '#ffffff';

// 적 그림 상자 (가로, 세로, 몸 가운데에서 그림 가운데까지 세로 차이)
const ENEMY_BOX: Record<EnemyKind, { width: number; height: number; dy: number }> = {
  crab: { width: 30, height: 28, dy: -3 },
  jelly: { width: 24, height: 28, dy: 3 },
  puffer: { width: 26, height: 22, dy: 0 },
  dart: { width: 38, height: 14, dy: 0 },
  gull: { width: 36, height: 24, dy: 0 },
};

// 헤엄·날갯짓 움직임 (띠로 잘라 밀기). 꽃게는 걷기 그림이 오기 전까지 통통 튀기만 한다
const ENEMY_WAVES: Record<EnemyKind, BandWave | null> = {
  crab: null,
  jelly: { kind: 'sway', count: 10, amp: 3.5, phase: 0, wave: 3 },
  puffer: { kind: 'swim', count: 10, amp: 1.6, phase: 0, wave: 2 },
  dart: { kind: 'swim', count: 12, amp: 2.6, phase: 0, wave: 3.5 },
  gull: { kind: 'flap', count: 12, amp: 6, phase: 0 },
};

// mode: 복어 1 = 부풂, 돌진 물고기 2 = 돌진 직전 떨림 (draw-enemies와 같은 뜻)
export function drawEnemySprite(
  ctx: DrawContext,
  image: SkImage,
  kind: EnemyKind,
  cx: number,
  cy: number,
  scale: number,
  angry: boolean,
  phase: number,
  mode: number,
  dir: number
): void {
  'worklet';
  const box = ENEMY_BOX[kind];
  const grow = kind === 'puffer' && mode === 1 ? 1.5 : 1;
  const size = fitSprite(image, box.width * scale * grow, box.height * scale * grow);
  let width = size.width;
  let height = size.height;
  let x = cx;
  let y = cy + box.dy * scale;
  // 해파리는 오므렸다 폈다, 복어는 숨쉬듯 부풂
  if (kind === 'jelly') {
    height *= 1 + Math.sin(phase) * 0.08;
    width *= 1 - Math.sin(phase) * 0.05;
  } else if (kind === 'puffer') {
    const breathe = 1 + Math.sin(phase * 2) * 0.05;
    width *= breathe;
    height *= breathe;
  }
  // 꽃게는 발바닥(몸 가운데 + 반 키 + 3)에 맞춘다: 걷기 그림마다 키가 달라도 땅에서 뜨지 않게.
  // 두 번째 걷기 그림(다리를 넓게 벌려 납작한 그림)은 몸이 작게 그려져 조금 키운다
  if (kind === 'crab') {
    if (image.height() < image.width() * 0.7) {
      width *= 1.1;
      height *= 1.1;
    }
    y = cy + (CRAB_HEIGHT / 2 + 3) * scale - height / 2;
  }
  // 걷기·헤엄 출렁임, 돌진 직전 떨림
  if (kind === 'crab') y -= Math.abs(Math.sin(phase)) * 0.8 * scale;
  else if (kind === 'dart' && mode === 2) x += Math.sin(phase * 40) * 1.5;
  else if (kind === 'gull') y += Math.sin(phase) * 1.5 * scale;
  else y += Math.sin(phase) * 1.2 * scale;
  const options = {
    flipX: dir < 0,
    tint: angry ? ANGRY_TINT : undefined,
    tintAlpha: angry ? 0.35 : 0,
  };
  const base = ENEMY_WAVES[kind];
  if (base === null) {
    drawSprite(ctx, image, x, y, width, height, options);
    return;
  }
  // 돌진 물고기는 돌진할 때 꼬리를 더 세게
  const amp = base.amp * scale * (kind === 'dart' && mode !== 0 ? 1.6 : 1);
  drawSpriteBands(ctx, image, x, y, width, height, { kind: base.kind, count: base.count, amp, phase, wave: base.wave }, options);
}

// 해달 그림의 그릴 높이 (그림마다 몸이 그려진 크기가 달라 높이로 맞춘다)
const OTTER_FRAME_HEIGHT = { hold: 32, shoot: 27 } as const;
// 쏜 뒤 이 시간 동안 쏘기 그림 (초): 방울이 손을 떠난 빈손 → 다시 방울 든 모습
const OTTER_SHOOT_POSE_SECONDS = 0.2;
// 걸을 때 뒤뚱거림 빠르기(라디안/초), 기우는 각도(라디안), 통통 높이
const OTTER_WADDLE_SPEED = 13;
const OTTER_WADDLE_TILT = 0.12;
const OTTER_WADDLE_HOP = 1.6;

// 해달: 발 가운데(footX, footY) 기준 (2026-12-19 사용자 결정).
// 평소·걸음·공중 → 처음 그림(방울을 든 해달), 쏘는 순간 → 쏘기 그림(빈손, 입 벌림). 점프 그림은 쓰지 않는다.
// 걸을 때는 다리 그림 대신 몸을 좌우로 뒤뚱 기울이며 통통 튄다. 그림이 없으면 false (도형으로 그림)
export function drawOtterSprite(
  ctx: DrawContext,
  sprites: BubbleSprites,
  footX: number,
  footY: number,
  otter: Otter,
  shotAgo: number,
  time: number
): boolean {
  'worklet';
  const flipX = otter.facing < 0;
  let image = sprites.otter;
  let height: number = OTTER_FRAME_HEIGHT.hold;
  let x = footX;
  let y = footY;
  let rotation = 0;
  // 서 있을 때 숨쉬기
  let stretch = 1 + Math.sin(time * 3) * 0.025;
  if (shotAgo < OTTER_SHOOT_POSE_SECONDS && sprites['otter-shoot']) {
    image = sprites['otter-shoot'];
    height = OTTER_FRAME_HEIGHT.shoot;
    // 쏘는 순간 앞으로 살짝 튀어 나갔다 돌아온다
    x += otter.facing * 2 * (1 - shotAgo / OTTER_SHOOT_POSE_SECONDS);
    stretch = 1;
  } else if (!otter.grounded) {
    // 공중: 서 있는 그림 그대로, 숨쉬기 없이
    stretch = 1;
  } else if (otter.walkTime > 0) {
    // 한 걸음마다 반대로 기울고, 발을 디딜 때 낮아졌다 걸음 사이에 떠오른다
    const step = otter.walkTime * OTTER_WADDLE_SPEED;
    rotation = Math.sin(step) * OTTER_WADDLE_TILT * otter.facing;
    y -= Math.abs(Math.sin(step)) * OTTER_WADDLE_HOP;
    stretch = 1 - Math.abs(Math.cos(step)) * 0.04;
  }
  if (image === null) return false;
  const h = height * stretch;
  const w = (image.width() / image.height()) * height;
  drawSprite(ctx, image, x, y - h / 2 + 1, w, h, { flipX, rotation });
  return true;
}

// 꽃게 걷기: 걷기 그림 두 장을 번갈아 (없으면 서 있는 그림)
export function crabFrame(sprites: BubbleSprites, phase: number): SkImage | null {
  'worklet';
  const walk1 = sprites['enemy-crab-walk1'];
  const walk2 = sprites['enemy-crab-walk2'];
  if (walk1 === null || walk2 === null) return sprites['enemy-crab'];
  return Math.sin(phase) >= 0 ? walk1 : walk2;
}

// 보스 그림 상자: 판정 상자보다 조금 크게. 소라게는 발 기준이라 위로 올린다
const BOSS_BOX = {
  hermit: { width: 88, height: 84, dy: -40 },
  octopus: { width: 84, height: 78, dy: 0 },
  manta: { width: 116, height: 62, dy: 0 },
  whale: { width: 148, height: 110, dy: -10 },
} as const;

// 보스 움직임: 문어는 촉수 출렁, 가오리는 날개 퍼덕, 고래는 꼬리 헤엄. 소라게는 걷기 그림이 오기 전까지 그대로
function bossWave(boss: Boss, scale: number): BandWave | null {
  'worklet';
  if (boss.kind === 'octopus') return { kind: 'sway', count: 16, amp: 7 * scale, phase: boss.phase * 0.7, wave: 3.5 };
  if (boss.kind === 'manta') return { kind: 'flap', count: 24, amp: 9 * scale, phase: boss.phase * 0.55 };
  if (boss.kind === 'whale') return { kind: 'swim', count: 20, amp: 5 * scale, phase: boss.phase * 0.5, wave: 2.5 };
  return null;
}

// 소라게 그림 그리기: 걸으면 걷기 그림을 번갈아. 그림마다 크기가 달라 가로 폭으로 맞추고 발바닥에 붙인다
function drawHermitSprite(
  ctx: DrawContext,
  still: SkImage,
  sprites: BubbleSprites,
  boss: Boss,
  flash: boolean,
  angry: boolean,
  shake: number
): void {
  'worklet';
  const walk1 = sprites['boss-hermit-walk1'];
  const walk2 = sprites['boss-hermit-walk2'];
  const walking = boss.grounded && Math.abs(boss.vx) > 5 && walk1 !== null && walk2 !== null;
  const second = Math.sin(boss.phase * 0.8) < 0;
  const image = walking ? (second ? walk2 : walk1) : still;
  if (image === null) return;
  const box = BOSS_BOX.hermit;
  // 첫 번째 걷기 그림은 집게를 앞으로 뻗어 몸이 작게 그려져 조금 키운다
  const grow = walking && !second ? 1.12 : 1;
  const size = fitSprite(image, box.width * grow, box.height * grow);
  const rage = angry && Math.sin(boss.phase * 3) > 0;
  drawSprite(ctx, image, boss.x + shake, boss.y + 2 - size.height / 2, size.width, size.height, {
    flipX: boss.dir < 0,
    tint: flash ? FLASH_TINT : rage ? ANGRY_TINT : undefined,
    tintAlpha: flash ? 0.7 : rage ? 0.28 : 0,
  });
}

export function drawBossSprite(
  ctx: DrawContext,
  image: SkImage,
  sprites: BubbleSprites,
  boss: Boss,
  flash: boolean,
  angry: boolean,
  shake: number
): void {
  'worklet';
  const box = BOSS_BOX[boss.kind];
  const size = fitSprite(image, box.width, box.height);
  let width = size.width;
  let height = size.height;
  // 소라게: 걸을 때 걷기 그림 두 장을 번갈아, 발바닥(boss.y)에 맞춘다
  if (boss.kind === 'hermit') {
    drawHermitSprite(ctx, image, sprites, boss, flash, angry, shake);
    return;
  }
  const bob = Math.sin(boss.phase * 0.5) * 2;
  // 문어는 숨쉬듯 늘었다 줄었다
  if (boss.kind === 'octopus') {
    height *= 1 + Math.sin(boss.phase * 0.7) * 0.05;
    width *= 1 - Math.sin(boss.phase * 0.7) * 0.03;
  }
  // 화가 나면 빨갛게 깜빡인다, 맞으면 하얗게 번쩍인다
  const rage = angry && Math.sin(boss.phase * 3) > 0;
  const options = {
    flipX: boss.dir < 0,
    tint: flash ? FLASH_TINT : rage ? ANGRY_TINT : undefined,
    tintAlpha: flash ? 0.7 : rage ? 0.28 : 0,
  };
  const x = boss.x + shake;
  const y = boss.y + box.dy + bob;
  // 화가 나면 더 크게 움직인다
  const wave = bossWave(boss, angry ? 1.4 : 1);
  if (wave === null) drawSprite(ctx, image, x, y, width, height, options);
  else drawSpriteBands(ctx, image, x, y, width, height, wave, options);
}

// 방울: 지름에 맞춰 그린다
export function drawBubbleSprite(ctx: DrawContext, image: SkImage, x: number, y: number, radius: number, alpha: number): void {
  'worklet';
  const side = radius * 2 + 2;
  drawSprite(ctx, image, x, y, side, side, { alpha });
}

// 간식: 바닥(bottom) 기준
export function drawTreatSprite(ctx: DrawContext, image: SkImage, x: number, bottom: number): void {
  'worklet';
  const size = fitSprite(image, TREAT_SIZE + 6, TREAT_SIZE + 6);
  drawSprite(ctx, image, x, bottom - size.height / 2, size.width, size.height);
}

// 아이템: 가운데(cy) 기준. 그림에 반짝이가 들어 있어 도형 반짝이는 그리지 않는다
export function drawItemSprite(ctx: DrawContext, image: SkImage, x: number, cy: number): void {
  'worklet';
  const size = fitSprite(image, ITEM_SIZE + 8, ITEM_SIZE + 8);
  drawSprite(ctx, image, x, cy, size.width, size.height);
}

// 물대포 줄기: 날아가는 쪽을 본다
export function drawJetSprite(ctx: DrawContext, image: SkImage, x: number, y: number, dir: number): void {
  'worklet';
  const size = fitSprite(image, JET_LENGTH * 1.7, JET_HEIGHT * 2);
  drawSprite(ctx, image, x - dir * 4, y, size.width, size.height, { flipX: dir < 0 });
}

// 배경: 세계를 꽉 채우도록 가운데를 잘라 그린다
export function drawBackgroundSprite(ctx: DrawContext, image: SkImage): void {
  'worklet';
  const { width, height } = BUBBLE_WORLD_SIZE;
  const scale = Math.max(width / image.width(), height / image.height());
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  drawSprite(ctx, image, width / 2, height / 2, width, height, {
    source: {
      x: (image.width() - sourceWidth) / 2,
      y: (image.height() - sourceHeight) / 2,
      width: sourceWidth,
      height: sourceHeight,
    },
  });
}

// 블록: 위가 빈 블록은 윗면 그림, 나머지는 속 그림. 이음매가 비치지 않게 조금 겹쳐 그린다
export function drawTileSprites(ctx: DrawContext, map: LevelMap, top: SkImage, inner: SkImage): void {
  'worklet';
  const side = TILE + 0.6;
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      if (!isBlock(map, column, row)) continue;
      const image = isBlock(map, column, row - 1) ? inner : top;
      drawSprite(ctx, image, column * TILE + TILE / 2, row * TILE + TILE / 2, side, side);
    }
  }
}
