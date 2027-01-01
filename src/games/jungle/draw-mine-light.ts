import { BlendMode, Skia } from '@shopify/react-native-skia';

import { fillBox, type DrawContext } from '../action/drawing';
import { DOT, drawCell, drawFrame } from './dots';
import { enemyPose } from './draw-enemies';
import { mineVisible, swingOf } from './draw-mine';
import { SHOT_SECONDS } from './cannon-smoke';
import { WARN_SECONDS } from './go-stop';
import { WALL_SMOKE_SECONDS } from './impacts';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSpriteName, JungleSprites } from './sprites';
import { groundTopAt } from './terrain';
import type { JungleWorld } from './world';

// 불 꺼진 광산의 빛 (worklet, 2027-01-02 동굴 7)
// 1) 어두운 막 한 장에 주변 빛을 깔고 등불·천장 등의 빛 그림을 더한 뒤, 하드라이트로 겹쳐 아래 그림을 어둡거나 밝게 한다 (막의 색 1 = 두 배 밝기)
// 2) 그 위에 스스로 빛나는 것(불꽃, 후광, 불티, 먼지, 눈빛, 통 글자)을 더한다

// 주변 빛: GO는 어두운 초록, STOP은 더 어두운 빨강
const AMBIENT = { go: 'rgb(38, 57, 31)', stop: 'rgb(50, 23, 20)', room: 'rgb(94, 84, 71)' } as const;
// 쏘거나 벽이 터질 때 번쩍이는 빛의 크기
const FLASH_SCALE = 0.68;
// 등불 그림: 32칸이 되풀이된다. 칸마다의 밝기는 export.js가 알려 준 값
const FLAME_FRAMES = 32;
const FLAME_FPS = 14;
const FLAME_GLOW = [0.94, 0.87, 0.88, 0.88, 0.86, 0.91, 0.88, 0.89, 0.91, 0.85, 0.79, 0.82, 0.81, 0.83, 0.94, 0.87, 0.86, 0.89, 0.89, 0.92, 0.93, 0.95, 0.93, 0.87, 0.9, 0.83, 0.81, 0.82, 0.81, 0.84, 0.85, 0.88];
const LAMP_LIGHT_W = 400;
const LAMP_LIGHT_H = 330;
// 깨기 전 등이 깜빡이는 빠르기와 어두울 때의 밝기
const BLINK_RATE = 6;
const BLINK_LOW = 0.25;
// 공기 중에 보이는 빛줄기
const BEAM = 0.24;
// 먼 불빛이 비추는 크기 (등불 빛 그림의 배율)
const FAR_SCALE = 0.4;
const EMBERS = 9;
const DUST = 16;
// 동작별 파수꾼 눈 자리 (몸 가운데에서, 발에서)
const EYES: Partial<Record<JungleSpriteName, readonly [number, number]>> = {
  'guard-walk1': [14.1, -46.5],
  'guard-walk2': [14.7, -48],
  'guard-walk3': [14.1, -46.5],
  'guard-walk4': [14.7, -48],
  'guard-doze': [14.1, -35.8],
  'guard-curl': [10, -22.9],
};

// 자리마다 정해진 0~1 수
function hash(a: number, b: number, c: number): number {
  'worklet';
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

function flameFrame(time: number, index: number): number {
  'worklet';
  return Math.floor(time * FLAME_FPS + index * 9) % FLAME_FRAMES;
}

function drawLightMask(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, flick: number): void {
  'worklet';
  const mine = world.level.mine;
  if (!mine) return;
  const { canvas, paint } = ctx;
  const mode = world.stopTime > 0 ? 'stop' : 'go';
  const area = { x: world.cameraX - DRAW_BLEED, y: world.cameraY - DRAW_BLEED, width: JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED * 2 };
  paint.setAlphaf(1);
  paint.setBlendMode(BlendMode.HardLight);
  canvas.saveLayer(paint, Skia.XYWHRect(area.x, area.y, area.width, area.height));
  paint.setBlendMode(BlendMode.SrcOver);
  fillBox(ctx, area, AMBIENT[world.bonusRoom >= 0 ? 'room' : mode]);
  paint.setBlendMode(BlendMode.Plus);
  for (let i = 0; i < mine.lamps.length; i++) {
    const lamp = mine.lamps[i];
    if (!mineVisible(world, lamp.x, 140)) continue;
    drawCell(ctx, sprites[`mine-light-lamp-${mode}`], 0, 0, LAMP_LIGHT_W, LAMP_LIGHT_H, lamp.x - LAMP_LIGHT_W / 2 / DOT, lamp.y + 18 / DOT, { alpha: flick });
  }
  for (let i = 0; i < world.switches.length; i++) {
    const item = world.switches[i];
    if (mineVisible(world, item.x, 60)) drawFrame(ctx, sprites[`mine-light-barrel-${mode}`], 0, 1, item.x, item.y);
  }
  // 붉은 등과 겹치면 너무 빨개지므로 STOP일 때는 등불 빛을 조금 줄인다
  const warm = mode === 'stop' ? 0.8 : 1.06;
  for (let i = 0; i < mine.lanterns.length; i++) {
    const item = mine.lanterns[i];
    if (mineVisible(world, item.x, 130)) drawFrame(ctx, sprites['mine-light-warm'], 0, 1, item.x, item.y + 8 / DOT, { alpha: Math.min(1, FLAME_GLOW[flameFrame(world.time, i)] * warm) });
  }
  // 먼 불빛도 둘레의 바위를 은은하게 비춘다
  for (let i = 0; i < mine.lights.length; i++) {
    const light = mine.lights[i];
    if (mineVisible(world, light.x, 60)) drawFrame(ctx, sprites['mine-light-warm'], 0, 1, light.x, light.y, { scale: FAR_SCALE, alpha: 0.5 + 0.1 * Math.sin(world.time * 5 + i * 2.3) });
  }
  for (let i = 0; i < world.cannonPuffs.length; i++) {
    const puff = world.cannonPuffs[i];
    if (puff.kind === 'shot' && puff.time < SHOT_SECONDS) drawFrame(ctx, sprites['mine-light-warm'], 0, 1, puff.x, puff.y, { scale: FLASH_SCALE, alpha: 0.75 * (1 - puff.time / SHOT_SECONDS) });
  }
  for (let i = 0; i < world.impacts.length; i++) {
    const spot = world.impacts[i];
    if (spot.wall !== 'none') drawFrame(ctx, sprites['mine-light-warm'], 0, 1, spot.x, spot.y, { scale: FLASH_SCALE, alpha: 0.9 * (1 - spot.time / WALL_SMOKE_SECONDS) });
  }
  // 출구 굴로 들어오는 바깥 빛
  if (mineVisible(world, world.level.finish, 90)) drawFrame(ctx, sprites['mine-light-day'], 0, 1, world.level.finish + 4, (groundTopAt(world.level.ground, world.level.finish) ?? 215) - 55);
  paint.setBlendMode(BlendMode.SrcOver);
  canvas.restore();
}

// 등불 하나: 유리 속 불꽃, 일렁이는 후광, 떠오르며 식는 불티, 빛 속의 먼지
function drawLantern(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, x: number, y: number, index: number): void {
  'worklet';
  const { paint } = ctx;
  const time = world.time;
  const loop = (time * FLAME_FPS) / FLAME_FRAMES;
  const frame = flameFrame(time, index);
  const cx = x + (Math.sin(loop * Math.PI * 2 + index) * 1.2) / DOT;
  const dot = 1 / DOT;
  // 매단 끈
  fillBox(ctx, { x: cx - dot, y: y - 34 * dot, width: dot * 2, height: 14 * dot }, '#29333b');
  drawCell(ctx, sprites['mine-lantern'], frame * 36, 0, 36, 52, cx - 18 * dot, y - 22 * dot);
  paint.setBlendMode(BlendMode.Plus);
  drawFrame(ctx, sprites['mine-glow-lantern'], 0, 1, cx, y + 8 * dot, { alpha: FLAME_GLOW[frame] });
  for (let i = 0; i < EMBERS; i++) {
    const turn = loop * (i < 4 ? 2 : 1) + hash(i, index, 3);
    const u = turn - Math.floor(turn);
    if (u > 0.95) continue;
    const sway = (4 + 9 * hash(i, index, 4)) * Math.sin(u * 6.28 * (1 + hash(i, index, 6)) + i * 2) * u;
    const ex = cx + ((hash(i, index, 5) - 0.5) * 13 + sway) * dot;
    const ey = y - (14 + u * (46 + 34 * hash(i, index, 7))) * dot;
    if (u < 0.5) drawFrame(ctx, sprites['mine-glow-ember'], 0, 1, ex, ey);
    fillBox(ctx, { x: ex, y: ey, width: dot, height: u < 0.35 && i % 3 === 0 ? dot * 2 : dot }, u < 0.3 ? '#fff4b4' : u < 0.6 ? '#ffb03e' : u < 0.85 ? '#e25c18' : '#822810');
  }
  for (let i = 0; i < DUST; i++) {
    const angle = hash(i, index, 11) * 6.28;
    const r = 22 + 64 * hash(i, index, 12);
    const phase = loop * Math.PI * 2 + i;
    const shine = (1 - r / 95) * (0.55 + 0.45 * Math.sin(phase * 2 + i));
    if (shine <= 0.12) continue;
    const mx = cx + (Math.cos(angle) * r + 4 * Math.sin(phase)) * dot;
    const my = y + (8 + Math.sin(angle) * r * 0.8 + 3 * Math.cos(phase + i)) * dot;
    fillBox(ctx, { x: mx, y: my, width: dot, height: dot }, `rgb(${Math.round(70 + 105 * shine)}, ${Math.round(46 + 96 * shine)}, ${Math.round(18 + 70 * shine)})`);
  }
  paint.setBlendMode(BlendMode.SrcOver);
}

export function drawMineLight(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const mine = world.level.mine;
  if (!mine) return;
  const { paint } = ctx;
  const mode = world.stopTime > 0 ? 'stop' : 'go';
  const blinking = world.stopTime > 0 && world.stopTime < WARN_SECONDS && Math.floor(world.stopTime * BLINK_RATE) % 2 === 0;
  const flick = blinking ? BLINK_LOW : 1;
  paint.setAntiAlias(false);
  drawLightMask(ctx, world, sprites, flick);
  paint.setBlendMode(BlendMode.Plus);
  for (let i = 0; i < mine.lights.length; i++) {
    const light = mine.lights[i];
    if (mineVisible(world, light.x, 30)) drawFrame(ctx, sprites['mine-glow-far'], 0, 1, light.x, light.y, { alpha: 0.8 + 0.2 * Math.sin(world.time * 5 + i * 2.3) * Math.sin(world.time * 3.1 + i) });
  }
  for (let i = 0; i < mine.lamps.length; i++) {
    const lamp = mine.lamps[i];
    if (!mineVisible(world, lamp.x, 140)) continue;
    drawCell(ctx, sprites[`mine-light-lamp-${mode}`], 0, 0, LAMP_LIGHT_W, LAMP_LIGHT_H, lamp.x - LAMP_LIGHT_W / 2 / DOT, lamp.y + 18 / DOT, { alpha: flick * BEAM });
    if (!blinking) drawFrame(ctx, sprites[`mine-glow-lamp-${mode}`], 0, 1, lamp.x, lamp.y + 22 / DOT);
  }
  for (let i = 0; i < world.switches.length; i++) {
    const item = world.switches[i];
    if (mineVisible(world, item.x, 40)) drawCell(ctx, sprites[`mine-glow-barrel-${mode}`], 0, 0, 53, 61, item.x - 26 / DOT, item.y + swingOf(item.time) - 30 / DOT);
  }
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (enemy.kind !== 'guard' || !mineVisible(world, enemy.x, 40)) continue;
    const eye = EYES[enemyPose(enemy, world.time, world.stopTime)];
    if (eye) drawFrame(ctx, sprites[`mine-glow-eye-${mode}`], 0, 1, enemy.x + (enemy.vx >= 0 ? eye[0] : -eye[0]), enemy.y + eye[1]);
  }
  paint.setBlendMode(BlendMode.SrcOver);
  for (let i = 0; i < mine.lanterns.length; i++) {
    const item = mine.lanterns[i];
    if (mineVisible(world, item.x, 70)) drawLantern(ctx, world, sprites, item.x, item.y, i);
  }
  paint.setAntiAlias(true);
}
