import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { isBossAngry, type Boss } from './boss';
import { drawHermit } from './bosses/draw-hermit';
import { drawManta } from './bosses/draw-manta';
import { drawOctopus } from './bosses/draw-octopus';
import { drawWhale } from './bosses/draw-whale';
import { drawBossSprite } from './draw-sprites';
import { BUBBLE_WORLD_SIZE, SPIKE_RADIUS, TILE } from './physics';
import type { BubbleSprites } from './sprites';
import type { Spike } from './spikes';

// 보스·보스가 쏜 것 그리기 (worklet), 화면 위쪽 보스 체력 막대. 보스 모양은 bosses/draw-*.ts
const SPIKE_BODY = '#5b3a7a';
const SPIKE_TIP = '#2d1b3d';
const INK = '#1d1a2b';
const INK_SHINE = '#5a4f7a';
const DROP = '#9fd8ff';
const DROP_SHINE = '#e8f7ff';
const BAR_BACK = 'rgba(0, 0, 0, 0.45)';
const BAR_FILL = '#ff6b6b';
const BAR_FILL_ANGRY = '#ff3b3b';

export function drawBoss(ctx: DrawContext, boss: Boss | null, sprites: BubbleSprites): void {
  'worklet';
  if (boss === null || boss.hp <= 0) return;
  const flash = boss.flash > 0;
  const angry = isBossAngry(boss);
  // 공격 예고 중에는 좌우로 떤다
  const shake = boss.windup > 0 ? Math.sin(boss.windup * 70) * 2.5 : 0;
  const image = sprites[`boss-${boss.kind}`];
  if (image) {
    drawBossSprite(ctx, image, sprites, boss, flash, angry, shake);
    return;
  }
  if (boss.kind === 'octopus') drawOctopus(ctx, boss, flash, angry, shake);
  else if (boss.kind === 'manta') drawManta(ctx, boss, flash, angry, shake);
  else if (boss.kind === 'whale') drawWhale(ctx, boss, flash, angry, shake);
  else drawHermit(ctx, boss, flash, angry, shake);
}

// 성게 가시: 도는 가시 8개
function drawUrchin(ctx: DrawContext, spike: Spike): void {
  'worklet';
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2 + spike.age * 6;
    const tipX = spike.x + Math.cos(angle) * (SPIKE_RADIUS + 4);
    const tipY = spike.y + Math.sin(angle) * (SPIKE_RADIUS + 4);
    const sideX = Math.cos(angle + Math.PI / 2) * 2;
    const sideY = Math.sin(angle + Math.PI / 2) * 2;
    fillPolygon(
      ctx,
      [
        [spike.x + sideX, spike.y + sideY],
        [tipX, tipY],
        [spike.x - sideX, spike.y - sideY],
      ],
      SPIKE_TIP
    );
  }
  fillCircle(ctx, { x: spike.x, y: spike.y, radius: SPIKE_RADIUS }, SPIKE_BODY);
}

export function drawSpikes(ctx: DrawContext, spikes: readonly Spike[]): void {
  'worklet';
  for (const spike of spikes) {
    if (spike.kind === 'ink') {
      fillCircle(ctx, { x: spike.x, y: spike.y, radius: SPIKE_RADIUS + 1 }, INK);
      fillCircle(ctx, { x: spike.x - 2, y: spike.y - 2, radius: 2 }, INK_SHINE);
    } else if (spike.kind === 'drop') {
      fillPolygon(
        ctx,
        [
          [spike.x, spike.y - SPIKE_RADIUS - 6],
          [spike.x + SPIKE_RADIUS, spike.y],
          [spike.x - SPIKE_RADIUS, spike.y],
        ],
        DROP
      );
      fillCircle(ctx, { x: spike.x, y: spike.y, radius: SPIKE_RADIUS }, DROP);
      fillCircle(ctx, { x: spike.x - 2, y: spike.y - 1, radius: 1.8 }, DROP_SHINE);
    } else {
      drawUrchin(ctx, spike);
    }
  }
}

// 화면 위쪽 보스 체력 막대
export function drawBossHpBar(ctx: DrawContext, boss: Boss | null): void {
  'worklet';
  if (boss === null || boss.hp <= 0) return;
  const width = BUBBLE_WORLD_SIZE.width - TILE * 4;
  const x = TILE * 2;
  const y = TILE + 6;
  fillBox(ctx, { x, y, width, height: 8 }, BAR_BACK, 4);
  fillBox(ctx, { x, y, width: (width * boss.hp) / boss.maxHp, height: 8 }, isBossAngry(boss) ? BAR_FILL_ANGRY : BAR_FILL, 4);
}
