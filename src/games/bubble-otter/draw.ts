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
import { SHOOT_COOLDOWN_SECONDS } from './physics';
import type { BubbleSprites } from './sprites';
import type { BubbleWorld } from './world';

// 버블 해달 세계 그리기 (worklet): 배경 → 블록 → 간식·아이템 → 적·보스 → 해달 → 방울 → 가시·물대포 → 조각 → 보스 체력
// 그림(sprites)이 있는 것은 그림으로, 없는 것(불러오기 전, 웹)은 도형으로 그린다
export function drawBubbleOtterWorld(ctx: DrawContext, world: BubbleWorld, sprites: BubbleSprites): void {
  'worklet';
  const theme = world.theme;
  drawBackground(ctx, theme, world.time, sprites[`bg-${theme}`]);
  drawTiles(ctx, world.map, theme, sprites[`tile-${theme}-top`], sprites[`tile-${theme}`]);
  drawTreats(ctx, world.treats, sprites);
  drawItems(ctx, world.items, world.time, sprites);
  drawEnemies(ctx, world.enemies, sprites);
  drawBoss(ctx, world.boss, sprites);
  drawOtter(ctx, world.otter, world.invincible, sprites, SHOOT_COOLDOWN_SECONDS - world.shootCooldown, world.time);
  drawBubbles(ctx, world.bubbles, sprites);
  drawSpikes(ctx, world.spikes);
  drawJets(ctx, world.jets, sprites.jet);
  drawParticles(ctx, world.particles);
  drawBossHpBar(ctx, world.boss);
}
