import { drawParticles } from '../action/particles';
import type { DrawContext } from '../action/drawing';
import { drawBackground } from './draw-background';
import { drawBoss, drawBossHpBar, drawSpikes } from './draw-boss';
import { drawBubbles } from './draw-bubbles';
import { drawEnemies } from './draw-enemies';
import { drawItems, drawJets } from './draw-items';
import { drawOtter } from './draw-otter';
import { drawTiles } from './draw-tiles';
import { drawTreats } from './draw-treats';
import type { BubbleWorld } from './world';

// 버블 해달 세계 그리기 (worklet): 배경 → 블록 → 간식·아이템 → 적·보스 → 해달 → 방울 → 가시·물대포 → 조각 → 보스 체력
export function drawBubbleOtterWorld(ctx: DrawContext, world: BubbleWorld): void {
  'worklet';
  drawBackground(ctx, world.theme, world.time);
  drawTiles(ctx, world.map, world.theme);
  drawTreats(ctx, world.treats);
  drawItems(ctx, world.items, world.time);
  drawEnemies(ctx, world.enemies);
  drawBoss(ctx, world.boss);
  drawOtter(ctx, world.otter, world.invincible);
  drawBubbles(ctx, world.bubbles);
  drawSpikes(ctx, world.spikes);
  drawJets(ctx, world.jets);
  drawParticles(ctx, world.particles);
  drawBossHpBar(ctx, world.boss);
}
