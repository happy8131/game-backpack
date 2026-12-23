import { drawSprite } from '../action/sprites';
import type { DrawContext } from '../action/drawing';
import { PLAYER_SIZE, SHOES_WARN_SECONDS } from './physics';
import { playerScreenX } from './player';
import { shoesScale } from './shoes';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 주인공 그림으로 그리기 (worklet). 판정 상자(PLAYER_SIZE)는 그대로이고 그림만 조금 크게 그린다.
// 준비·멈춤 → 서기(숨쉬기), 던진 순간 → 던지기(자전거면 자전거 던지기), 걷기 → 걷기 4장,
// 번개 운동화로 달리기 → 뛰기 4장, 공중 → 점프, 쓰러짐·실패 → 쓰러짐. 뒤로 걸으면 좌우를 뒤집는다.
// 걷기·뛰기 4장은 다리가 엇갈린다(1·3장 앞발이 서로 다름, 2026-12-20 사용자 그림).
// 그림이 없으면 false (도형으로 그림)

// 그릴 키 (판정 키 42보다 조금 크게)
const DRAW_HEIGHT = 50;
// 걷기·뛰기 그림이 한 장 바뀌는 데 가는 거리 (4장이 한 걸음 두 번)
const WALK_STEP = 15;
const DASH_STEP = 19;
// 자전거 탄 그림 키 (자전거만큼 조금 크게)
const BIKE_DRAW_HEIGHT = 58;
// 던지기 자세를 보여 주는 시간
const THROW_POSE_SECONDS = 0.2;

export function drawRunnerSprite(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): boolean {
  'worklet';
  const feetY = world.player.y;
  const centerX = playerScreenX(world) + PLAYER_SIZE.width / 2;
  const down = world.phase === 'failed' || world.phase === 'down';
  const onGround = world.player.grounded;
  // 자전거는 안 눌러도 앞으로 가므로 움직이는 모습 (운동화는 누를 때만 움직임)
  const moving = world.walk !== 0 || (world.bike && world.shoes <= 0);
  const walking = onGround && moving && (world.phase === 'running' || world.phase === 'cleared');
  let image = sprites['runner-idle'];
  let height = DRAW_HEIGHT;
  let squash = 1;
  let lift = 0;
  const rotation = 0;
  if (down && sprites['runner-down']) {
    image = sprites['runner-down'];
    height = DRAW_HEIGHT * 0.8;
  } else if (world.bike && world.time - world.throwTime < THROW_POSE_SECONDS && sprites['runner-bike-throw']) {
    // 자전거 타며 던진 순간
    image = sprites['runner-bike-throw'];
    height = BIKE_DRAW_HEIGHT;
  } else if (world.bike && sprites['runner-bike']) {
    // 전기자전거: 달릴 때 살짝 덜컹거린다
    image = sprites['runner-bike'];
    height = BIKE_DRAW_HEIGHT;
    lift = onGround ? Math.abs(Math.sin(world.distance / 18)) * 1.5 : 0;
  } else if (world.time - world.throwTime < THROW_POSE_SECONDS && sprites['runner-throw']) {
    // 던진 순간 잠깐 던지기 자세
    image = sprites['runner-throw'];
  } else if (!onGround && sprites['runner-jump']) {
    image = sprites['runner-jump'];
  } else if (walking && world.shoes > 0 && sprites['runner-dash1']) {
    // 번개 운동화: 뛰기 4장, 걸음마다 통통
    const frame = Math.floor(Math.abs(world.distance) / DASH_STEP) % 4;
    image = frame === 0 ? sprites['runner-dash1'] : frame === 1 ? sprites['runner-dash2'] : frame === 2 ? sprites['runner-dash3'] : sprites['runner-dash4'];
    lift = frame % 2 === 0 ? 2.5 : 0;
  } else if (walking && sprites['runner-walk1']) {
    // 보통 걷기 4장, 발이 모일 때(2·4장) 살짝 올라간다
    const frame = Math.floor(Math.abs(world.distance) / WALK_STEP) % 4;
    image = frame === 0 ? sprites['runner-walk1'] : frame === 1 ? sprites['runner-walk2'] : frame === 2 ? sprites['runner-walk3'] : sprites['runner-walk4'];
    lift = frame % 2 === 1 ? 1.2 : 0;
  } else {
    // 서 있으면 숨쉬듯 살짝
    squash = 1 + Math.sin(world.time * 4) * 0.02;
  }
  if (image === null) return false;
  // 번개 운동화: 몸이 커진다 (쓰러진 모습은 그대로)
  const grow = down ? 1 : shoesScale(world);
  const h = height * squash * grow;
  const w = (image.width() / image.height()) * height * grow;
  drawSprite(ctx, image, centerX, feetY - lift - h / 2 + 1, w, h, { rotation, flipX: world.facing < 0 });
  // 번개 운동화: 몸이 노랗게 번쩍인다 (끝나기 전에는 빠르게 깜빡임)
  if (world.shoes > 0) {
    const warn = world.shoes < SHOES_WARN_SECONDS;
    const glow = warn ? (Math.floor(world.time * 10) % 2 === 0 ? 0.5 : 0) : 0.25 + Math.sin(world.time * 12) * 0.15;
    if (glow > 0) {
      drawSprite(ctx, image, centerX, feetY - lift - h / 2 + 1, w, h, { rotation, flipX: world.facing < 0, tint: '#ffe14d', tintAlpha: glow });
    }
  }
  return true;
}
