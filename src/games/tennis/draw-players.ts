import type { SkImage } from '@shopify/react-native-skia';

import { fillCircle, strokeCircle, strokeLine, type DrawContext } from '../action/drawing';
import { drawSprite, fitSprite } from '../action/sprites';
import { fillShadow } from './draw-ball';
import { PLAYER_RADIUS, SWING_CONTACT_AT, SWING_TIME } from './physics';
import type { TennisSprites } from './sprites';
import type { Player, Side, TennisWorld } from './world';

// 그림이 없거나 불러오기 전에 쓰는 도형 색: 나 빨강, 상대 파랑
const COLORS = {
  me: { shirt: '#e5484d', edge: '#8f1d22', skin: '#f2c9a0', hair: '#5a3825' },
  ai: { shirt: '#2f6fd6', edge: '#163a73', skin: '#e9b98d', hair: '#2b2b2b' },
} as const;
const RACKET = '#2b2f36';
const STRINGS = 'rgba(255, 255, 255, 0.55)';
const RACKET_LENGTH = 21;
// 선수 그림 크기 (화면 단위)와 발 위치: 그림 가운데를 선수 자리보다 이만큼 위에 둔다
const SPRITE_HEIGHT = 52;
const SPRITE_WIDTH = 56;
const SPRITE_LIFT = 15;
// 발 위치: 그림 아래 끝을 선수 자리에서 이만큼 아래에 맞춘다 (자세마다 그림 높이가 달라도 발이 같은 자리)
const FEET_BELOW = SPRITE_HEIGHT / 2 - SPRITE_LIFT;
// 내 휘두르기 3장 (2026-12-23 사용자 그림, 뒷모습): 젖히기 → 맞히는 순간 → 마무리. 휘두르기 진행(0~1)에서 바뀌는 때
const SWING_FOLLOW_AT = 0.55;
// 휘두르기 그림은 팔·라켓이 옆으로 뻗어 넓다: 높이로 맞추고 폭은 넉넉히
const SWING_MAX_WIDTH = 80;
// 뛰는 그림은 이 시간마다 좌우를 뒤집어 다리를 번갈아 보이게 한다
const STRIDE_TIME = 0.16;

// 라켓 각도 (화면 기준 라디안): 나는 오른쪽 위에 들고, 휘두르면 오른쪽 아래(뒤)에서 왼쪽 위(앞)로.
// 상대는 반대로 돌려서 (아래를 봄)
function racketAngle(player: Player, side: Side): number {
  'worklet';
  let angle = -0.6;
  if (player.swing > 0) {
    const progress = 1 - player.swing / SWING_TIME;
    angle = 0.7 - progress * 3.1;
  }
  return side === 'me' ? angle : angle + Math.PI;
}

// 그림이 없을 때: 그림자, 라켓, 몸, 머리 도형
function drawPlayerShape(ctx: DrawContext, player: Player, side: Side): void {
  'worklet';
  const color = COLORS[side];
  const angle = racketAngle(player, side);
  const handX = player.x + Math.cos(angle) * PLAYER_RADIUS * 0.8;
  const handY = player.y + Math.sin(angle) * PLAYER_RADIUS * 0.8;
  const headX = player.x + Math.cos(angle) * RACKET_LENGTH;
  const headY = player.y + Math.sin(angle) * RACKET_LENGTH;
  strokeLine(ctx, { x: handX, y: handY }, { x: headX, y: headY }, RACKET, 3);
  fillCircle(ctx, { x: headX + Math.cos(angle) * 6, y: headY + Math.sin(angle) * 6, radius: 7 }, STRINGS);
  strokeCircle(ctx, { x: headX + Math.cos(angle) * 6, y: headY + Math.sin(angle) * 6, radius: 7 }, RACKET, 2.5);
  fillCircle(ctx, { x: player.x, y: player.y, radius: PLAYER_RADIUS + 1.5 }, color.edge);
  fillCircle(ctx, { x: player.x, y: player.y, radius: PLAYER_RADIUS }, color.shirt);
  const facing = side === 'me' ? -1 : 1;
  fillCircle(ctx, { x: player.x, y: player.y + facing * 2, radius: 7.5 }, color.skin);
  fillCircle(ctx, { x: player.x, y: player.y - facing * 1, radius: 6 }, color.hair);
}

// 지금 모습: 서브 올리는 중 → 서브, 휘두르는 중 → 치기, 달리는 중 → 뛰기, 아니면 준비 자세
type SpritePick = { image: SkImage | null; flipX: boolean };

function pickSprite(world: TennisWorld, player: Player, side: Side, sprites: TennisSprites): SpritePick {
  'worklet';
  const serving = world.phase === 'serve' && world.server === side && world.toss >= 0;
  if (side === 'me') {
    // 내 서브 3단계 (2026-12-22 참고 그림, 옆모습): 기다릴 때 공 내밀고 준비 → 올리는 동안 왼손 들고 라켓 뒤로 → 친 직후 휘두름
    if (world.phase === 'serve' && world.server === 'me') {
      if (world.toss < 0) return { image: sprites['player-me-serve-ready'] ?? sprites['player-me-ready'], flipX: false };
      return { image: sprites['player-me-serve-toss'] ?? sprites['player-me-serve'], flipX: false };
    }
    if (player.swing > 0) {
      const progress = 1 - player.swing / SWING_TIME;
      // 서브를 친 직후는 마무리 그림만
      if (world.ball.serve && world.ball.lastHitter === 'me') return { image: sprites['player-me-swing3'], flipX: false };
      if (progress < SWING_CONTACT_AT) return { image: sprites['player-me-swing1'], flipX: false };
      if (progress < SWING_FOLLOW_AT) return { image: sprites['player-me-swing2'], flipX: false };
      return { image: sprites['player-me-swing3'], flipX: false };
    }
    if (serving) return { image: sprites['player-me-serve'], flipX: false };
    if (player.run > 0.05) return { image: sprites['player-me-run'], flipX: false };
    return { image: sprites['player-me-ready'], flipX: false };
  }
  // 상대 서브 (2026-12-23): 기다릴 때 공·라켓 모아 준비 → 올리는 동안 손 들고 라켓 뒤로 → 휘두르기
  if (world.phase === 'serve' && world.server === 'ai') {
    if (world.toss < 0) return { image: sprites['player-ai-serve-ready'] ?? sprites['player-ai-ready'], flipX: false };
    return { image: sprites['player-ai-serve-toss'] ?? sprites['player-ai-serve'], flipX: false };
  }
  if (serving) return { image: sprites['player-ai-serve'], flipX: false };
  // 휘두르기 그림만 오른손잡이로 그려져 있어서(팔이 몸을 가로질러 라켓을 듦) 좌우로 뒤집어 왼손잡이로 맞춘다 (2026-12-23)
  if (player.swing > 0) return { image: sprites['player-ai-swing'], flipX: true };
  if (player.run > 0.05) return { image: sprites['player-ai-run'], flipX: false };
  return { image: sprites['player-ai-ready'], flipX: false };
}

// 선수 하나: 발밑 그림자와 그림 (그림이 없으면 도형)
export function drawPlayer(ctx: DrawContext, world: TennisWorld, side: Side, sprites: TennisSprites): void {
  'worklet';
  const player = side === 'me' ? world.me : world.ai;
  fillShadow(ctx, player.x, player.y + 6, PLAYER_RADIUS * 2.4, PLAYER_RADIUS * 1.1, 0.3);
  const pick = pickSprite(world, player, side, sprites);
  const image = pick.image;
  if (!image) {
    drawPlayerShape(ctx, player, side);
    return;
  }
  const swinging = side === 'me' && player.swing > 0;
  const size = fitSprite(image, swinging ? SWING_MAX_WIDTH : SPRITE_WIDTH, SPRITE_HEIGHT);
  const running = player.run > 0.05 && player.swing <= 0 && world.phase !== 'serve';
  const flipX = pick.flipX || (running && Math.floor(player.run / STRIDE_TIME) % 2 === 1);
  // 뛸 때 살짝 통통 튄다
  const bob = running ? Math.abs(Math.sin((player.run / STRIDE_TIME) * Math.PI)) * 2 : 0;
  // 발을 같은 자리에 맞춘다
  const centerY = player.y + FEET_BELOW - size.height / 2 - bob;
  drawSprite(ctx, image, player.x, centerY, size.width, size.height, { flipX });
}
