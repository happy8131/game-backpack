import type { DrawContext } from '../../action/drawing';
import type { SkyShooterWorld } from '../world';
import { drawCannon } from './cannon-draw';
import { drawCarrier } from './carrier-draw';
import { drawCitadel } from './citadel-draw';
import { drawFortress } from './fortress-draw';
import { drawLaserBoss } from './laser-draw';
import { drawSpinner } from './spinner-draw';
import { drawSplitter } from './splitter-draw';
import { drawTwin } from './twin-draw';

// 보스 그리기: 종류별 그리기 파일로 나눠 보낸다 (worklet)
export function drawBoss(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  const flash = boss.flash > 0;
  switch (boss.kind) {
    case 'cannon':
      drawCannon(ctx, boss, flash);
      break;
    case 'spinner':
      drawSpinner(ctx, boss, flash);
      break;
    case 'twin':
      drawTwin(ctx, boss, flash);
      break;
    case 'fortress':
      drawFortress(ctx, boss, flash);
      break;
    case 'laser':
      drawLaserBoss(ctx, boss, flash);
      break;
    case 'carrier':
      drawCarrier(ctx, boss, flash, world.player);
      break;
    case 'splitter':
      drawSplitter(ctx, boss, flash);
      break;
    case 'citadel':
      drawCitadel(ctx, boss, flash);
      break;
  }
}
