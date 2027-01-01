import { ClipOp, Skia } from '@shopify/react-native-skia';

import { drawParticles } from '../action/particles';
import { fillBox, type DrawContext } from '../action/drawing';
import { drawBoss, drawBossBar } from './draw-boss';
import { drawBoxes } from './draw-boxes';
import { drawFloats, drawWater, drawWaves } from './draw-water';
import { drawBoulders, drawCart, drawDarkness, drawFirefly } from './draw-cave';
import { drawCannons } from './draw-cannons';
import { drawBalloons, drawCoconuts, drawFruits, drawLetters, drawPickups, drawStatues, drawStatueSlots } from './draw-items';
import { drawEnemies } from './draw-enemies';
import { drawBonusTimer, drawSeeds } from './draw-extras';
import { drawImpacts } from './draw-impacts';
import { drawLair } from './draw-lair';
import { drawMineBacks, drawMineHangings, drawMineIsles, drawMineSides } from './draw-mine';
import { drawMineLight } from './draw-mine-light';
import { drawPlayer } from './draw-player';
import { drawAnimals } from './draw-rides';
import { drawScenery } from './draw-scenery';
import { drawSnowballs, drawThorns } from './draw-snow';
import { drawFleers, drawPartner } from './draw-team';
import { drawFlags, drawGround } from './draw-terrain';
import { drawClimbs } from './draw-climbs';
import { drawRain } from './draw-rain';
import { drawCannonSmoke } from './draw-cannon-smoke';
import { drawRoomHoles } from './draw-room-holes';
import { drawRoomFrontSpikes, drawRoomPillars, drawRoomPit } from './draw-room-pit';
import { drawStageBack, nightAmount } from './draw-stage-back';
import { drawBatSpikes, drawFrontPillars } from './draw-stage-front';
import { drawStageGround, drawStagePlatforms, drawStagePlatformsBack } from './draw-stage-ground';
import { drawDoors, drawFinishMountain, drawStageFlags } from './draw-stage-props';
import { drawTires } from './draw-tires';
import { drawWalls } from './draw-walls';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE, WATER_SURFACE } from './physics';
import { fadeAmount } from './room-change';
import { clearShade, inDarkRoom, setShade, SHADE } from './room-shade';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 광산에서 물건을 미리 밝히는 정도
const MINE_LIFT = 1.55;

// 정글 모험 그리기 (worklet): 배경은 화면 기준, 나머지는 화면을 cameraX만큼 옮겨 코스 좌표로 그린다
export function drawJungleWorld(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  // 정글 월드(scene)는 도트 배경, 나머지 월드는 아직 코드 그림
  const scene = world.level.scene !== null;
  if (scene) drawStageBack(ctx, world, sprites);
  else drawScenery(ctx, world.cameraX, world.level.theme, world.time);
  const shake = world.shake > 0 ? Math.sin(world.time * 80) * 3 * world.shake * 3 : 0;
  ctx.canvas.save();
  ctx.canvas.translate(-world.cameraX + shake, -world.cameraY);
  drawWater(ctx, world);
  drawFloats(ctx, world);
  if (scene) {
    drawFinishMountain(ctx, world, sprites);
    drawMineBacks(ctx, world, sprites);
    drawStagePlatformsBack(ctx, world, sprites);
    drawClimbs(ctx, world, sprites);
    drawRoomPit(ctx, world, sprites);
    drawStageGround(ctx, world, sprites);
    drawMineSides(ctx, world, sprites);
    drawStagePlatforms(ctx, world, sprites);
    drawRoomHoles(ctx, world, sprites);
    drawLair(ctx, world, sprites);
    drawDoors(ctx, world, sprites);
    drawStageFlags(ctx, world, sprites);
    drawBatSpikes(ctx, world, sprites);
    drawTires(ctx, world, sprites);
  } else {
    drawGround(ctx, world);
    drawFlags(ctx, world);
    drawClimbs(ctx, world, sprites);
  }
  // 어두운 방: 주인공·과일·연기까지 그늘지게 (타이어 섬은 잘 보이게 그림 자체에 빛을 넣었다)
  const shaded = inDarkRoom(world);
  if (shaded) setShade(ctx, SHADE.things);
  drawWalls(ctx, world, sprites);
  // 광산: 빛을 씌우면 어두워지는 만큼 주인공·적·물건을 미리 밝게 그린다
  const mine = world.level.mine !== null;
  if (mine) {
    setShade(ctx, MINE_LIFT, 0);
    drawMineIsles(ctx, world, sprites);
  }
  drawBoxes(ctx, world, sprites);
  drawFruits(ctx, world, sprites);
  drawBalloons(ctx, world, sprites);
  drawLetters(ctx, world, sprites);
  drawStatues(ctx, world, sprites);
  drawEnemies(ctx, world, sprites);
  drawBoulders(ctx, world);
  drawSnowballs(ctx, world);
  drawThorns(ctx, world);
  drawBoss(ctx, world, sprites);
  drawAnimals(ctx, world, sprites);
  // 물에 빠지면 물 위로 나온 부분만 그려 가라앉는 것처럼 보이게
  const sinking =
    world.level.theme === 'waterfall' && world.downReason === 'pit' && (world.phase === 'down' || world.phase === 'failed');
  if (sinking) {
    const width = JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2;
    ctx.canvas.save();
    ctx.canvas.clipRect(Skia.XYWHRect(world.cameraX - DRAW_BLEED, -DRAW_BLEED, width, DRAW_BLEED + WATER_SURFACE), ClipOp.Intersect, true);
  }
  // 정글 월드 결승: 바위산 문 안으로 들어가면 안 보인다
  const entering = scene && world.phase === 'cleared';
  if (entering) {
    ctx.canvas.save();
    ctx.canvas.clipRect(Skia.XYWHRect(world.cameraX - DRAW_BLEED, world.cameraY - DRAW_BLEED, world.level.finish + 8 - world.cameraX + DRAW_BLEED, DRAW_BLEED * 3), ClipOp.Intersect, true);
  }
  drawPartner(ctx, world, sprites);
  // 든 코코넛이 주인공 위에 보이게 주인공 다음에
  drawPlayer(ctx, world, sprites);
  drawCart(ctx, world);
  drawCoconuts(ctx, world, sprites);
  if (entering) ctx.canvas.restore();
  if (sinking) ctx.canvas.restore();
  // 대포는 안에 숨은 주인공을 가리게 주인공 다음에
  if (!mine) {
    drawCannons(ctx, world, sprites);
    drawCannonSmoke(ctx, world, sprites);
  }
  drawFleers(ctx, world, sprites);
  drawSeeds(ctx, world, sprites);
  drawWaves(ctx, world);
  drawFirefly(ctx, world);
  if (mine) {
    drawMineHangings(ctx, world, sprites);
    clearShade(ctx);
    drawMineLight(ctx, world, sprites);
    // 어두운 방에서도 대포통과 연기는 또렷하게
    drawCannons(ctx, world, sprites);
    drawCannonSmoke(ctx, world, sprites);
  }
  drawPickups(ctx, world, sprites);
  drawImpacts(ctx, world, sprites);
  drawParticles(ctx, world.particles);
  if (shaded) clearShade(ctx);
  drawFrontPillars(ctx, world, sprites);
  drawRoomFrontSpikes(ctx, world, sprites);
  drawRoomPillars(ctx, world, sprites);
  ctx.canvas.restore();
  // 어두운 판: 주인공 둘레만 밝게 (체력 막대·남은 시간은 덮지 않게 먼저)
  drawDarkness(ctx, world);
  if (scene) drawRain(ctx, world, sprites, nightAmount(world));
  const dark = fadeAmount(world);
  if (dark > 0) fillBox(ctx, { x: -DRAW_BLEED, y: -DRAW_BLEED, width: JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED * 2 }, `rgba(0, 0, 0, ${dark})`);
  // 화면 기준: 보스 체력, 보너스 방 남은 시간
  drawBossBar(ctx, world);
  drawBonusTimer(ctx, world);
  drawStatueSlots(ctx, world, sprites);
}
