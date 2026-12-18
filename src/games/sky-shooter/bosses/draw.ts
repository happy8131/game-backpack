import type { DrawContext } from '../../action/drawing';
import type { SkyShooterSprites } from '../sprites';
import type { SkyShooterWorld } from '../world';
import { drawCannon } from './cannon-draw';
import { drawCarrier } from './carrier-draw';
import { drawCitadel } from './citadel-draw';
import { drawFortress } from './fortress-draw';
import { drawLaserBoss } from './laser-draw';
import { drawSpinner } from './spinner-draw';
import { drawSplitter } from './splitter-draw';
import { drawTwin } from './twin-draw';

// 보스 그리기: 종류별 그리기 파일로 나눠 보낸다 (worklet). 그림을 못 불러왔으면 각 파일이 도형으로 그린다
export function drawBoss(ctx: DrawContext, world: SkyShooterWorld, sprites: SkyShooterSprites): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  const flash = boss.flash > 0;
  // 스테이지가 따로 정한 그림(4~7스테이지)이 있으면 그것, 없으면 보스 종류의 그림
  const image = sprites[world.config.boss.sprite ?? `boss-${boss.kind}`];
  switch (boss.kind) {
    case 'cannon':
      drawCannon(ctx, boss, flash, image);
      break;
    case 'spinner':
      drawSpinner(ctx, boss, flash, image);
      break;
    case 'twin':
      drawTwin(ctx, boss, flash, image);
      break;
    case 'fortress':
      drawFortress(ctx, boss, flash, image);
      break;
    case 'laser':
      drawLaserBoss(ctx, boss, flash, image);
      break;
    case 'carrier':
      drawCarrier(ctx, boss, flash, world.player, image);
      break;
    case 'splitter':
      drawSplitter(ctx, boss, flash, image);
      break;
    case 'citadel':
      drawCitadel(ctx, boss, flash, image);
      break;
  }
}
