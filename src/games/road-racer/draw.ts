import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { drawCar, drawPlayerMarker } from './draw-car';
import { drawPads, drawTrackObjects } from './draw-objects';
import { drawLines, drawRoad, drawScenery, screenYOf } from './draw-road';
import { RACER_WORLD_SIZE } from './physics';
import type { RacerSprites } from './sprites';
import { carScreenY, type RaceWorld } from './world';

// 오른쪽 위 진행 막대: 출발에서 결승까지 내 차가 어디쯤인지
const BAR = { x: RACER_WORLD_SIZE.width - 14, y: 16, width: 6, height: 140 };

function drawProgress(ctx: DrawContext, world: RaceWorld): void {
  'worklet';
  const progress = Math.min(1, Math.max(0, world.car.d / world.road.length));
  fillBox(ctx, BAR, 'rgba(0,0,0,0.35)', 3);
  fillBox(ctx, { x: BAR.x, y: BAR.y - 4, width: BAR.width, height: 4 }, '#ffffff', 1);
  // AI는 작은 흰 점, 내 차는 큰 빨간 점
  for (const rival of world.rivals) {
    const rivalProgress = Math.min(1, Math.max(0, rival.d / world.road.length));
    fillCircle(ctx, { x: BAR.x + BAR.width / 2, y: BAR.y + BAR.height * (1 - rivalProgress), radius: 3 }, '#f1f3f5');
  }
  fillCircle(ctx, { x: BAR.x + BAR.width / 2, y: BAR.y + BAR.height * (1 - progress), radius: 5 }, '#e5484d');
}

// 로드 레이서 세계 그리기 (worklet): 도로 → 출발·결승선 → 부스터 발판 → 캔·장애물 → 길가 장식 → AI 차 → 내 차 → 진행 막대
export function drawRoadRacerWorld(ctx: DrawContext, world: RaceWorld, sprites: RacerSprites): void {
  'worklet';
  drawRoad(ctx, world);
  drawLines(ctx, world);
  drawPads(ctx, world, sprites);
  drawTrackObjects(ctx, world, sprites);
  drawScenery(ctx, world);
  // AI 차 (화면 안에 있는 것만), 그 위에 내 차
  for (const rival of world.rivals) {
    const y = screenYOf(world, rival.d);
    if (y > -60 && y < world.viewHeight + 60) drawCar(ctx, rival, y, world.time, sprites);
  }
  // 내 차: 빛 테두리와 머리 위 화살표를 먼저 그리고 그 위에 차
  const carY = carScreenY(world);
  drawPlayerMarker(ctx, world.car.x, carY, world.time);
  drawCar(ctx, world.car, carY, world.time, sprites);
  drawProgress(ctx, world);
}
