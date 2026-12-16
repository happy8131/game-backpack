import type { Box } from '../action/collision';
import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';

// 땅 위 장애물 그리기: 나무 상자, 줄무늬 기둥, 굴러오는 통, 가시 바닥, 스프링 발판, 굴러오는 돌덩이

const COLORS = {
  wood: '#c8893f',
  woodDark: '#8b5a2b',
  woodHit: '#d9b48a',
  pillar: '#e5484d',
  pillarStripe: '#ffffff',
  pillarHit: '#f2a5a7',
  barrel: '#a5532a',
  barrelBand: '#5b3a1e',
  barrelHit: '#d9a07f',
  spikeBase: '#4a4f5a',
  spike: '#c9ced6',
  spikeTip: '#ffffff',
  spikeHit: '#f2a5a7',
  springBase: '#b3262b',
  springCoil: '#c9ced6',
  springTop: '#e5484d',
  boulder: '#8a8f99',
  boulderLight: '#a9aeb7',
  boulderSpot: '#6b707a',
};

// 나무 상자: 테두리와 가운데 가로대
export function drawCrate(ctx: DrawContext, box: Box, hit: boolean): void {
  'worklet';
  fillBox(ctx, box, COLORS.woodDark, 3);
  const inner = { x: box.x + 3, y: box.y + 3, width: box.width - 6, height: box.height - 6 };
  fillBox(ctx, inner, hit ? COLORS.woodHit : COLORS.wood, 2);
  fillBox(ctx, { x: inner.x, y: box.y + box.height / 2 - 2, width: inner.width, height: 4 }, COLORS.woodDark);
}

// 줄무늬 기둥
export function drawPillar(ctx: DrawContext, box: Box, hit: boolean): void {
  'worklet';
  fillBox(ctx, box, hit ? COLORS.pillarHit : COLORS.pillar, 4);
  for (let y = box.y + 12; y < box.y + box.height - 8; y += 26) {
    fillBox(ctx, { x: box.x + 3, y, width: box.width - 6, height: 9 }, COLORS.pillarStripe);
  }
}

// 굴러오는 통: 옆에서 본 둥근 통. 다가올수록(코스 위치가 줄수록) 테가 돌아간다
export function drawBarrel(ctx: DrawContext, box: Box, hit: boolean, courseX: number): void {
  'worklet';
  const radius = box.width / 2;
  const cx = box.x + radius;
  const cy = box.y + box.height / 2;
  fillCircle(ctx, { x: cx, y: cy, radius }, COLORS.barrelBand);
  fillCircle(ctx, { x: cx, y: cy, radius: radius - 3 }, hit ? COLORS.barrelHit : COLORS.barrel);
  // 굴러가는 테 (코스 위치에 따라 각도가 바뀐다)
  const angle = -courseX / radius;
  for (let i = 0; i < 2; i++) {
    const a = angle + i * (Math.PI / 2);
    const dx = Math.cos(a) * (radius - 4);
    const dy = Math.sin(a) * (radius - 4);
    fillPolygon(
      ctx,
      [[cx - dx - dy * 0.12, cy - dy + dx * 0.12], [cx + dx - dy * 0.12, cy + dy + dx * 0.12], [cx + dx + dy * 0.12, cy + dy - dx * 0.12], [cx - dx + dy * 0.12, cy - dy - dx * 0.12]],
      COLORS.barrelBand
    );
  }
  fillCircle(ctx, { x: cx, y: cy, radius: 4 }, COLORS.barrelBand);
}

// 가시 바닥: 낮은 받침 위에 뾰족한 가시가 줄지어 있다
export function drawSpikes(ctx: DrawContext, box: Box, hit: boolean): void {
  'worklet';
  const baseHeight = 5;
  const bottom = box.y + box.height;
  fillBox(ctx, { x: box.x, y: bottom - baseHeight, width: box.width, height: baseHeight }, COLORS.spikeBase, 2);
  const spikeWidth = 12;
  const count = Math.max(1, Math.floor(box.width / spikeWidth));
  const step = box.width / count;
  for (let i = 0; i < count; i++) {
    const left = box.x + i * step;
    const tip = { x: left + step / 2, y: box.y };
    fillPolygon(ctx, [[left + 1, bottom - baseHeight], [tip.x, tip.y], [left + step - 1, bottom - baseHeight]], hit ? COLORS.spikeHit : COLORS.spike);
    fillCircle(ctx, { x: tip.x, y: tip.y + 2, radius: 1.5 }, COLORS.spikeTip);
  }
}

// 스프링 발판: 빨간 받침 두 장 사이에 용수철 (밟으면 높이 튀어 오름)
export function drawSpring(ctx: DrawContext, box: Box, time: number): void {
  'worklet';
  const bottom = box.y + box.height;
  const squash = 1 + Math.sin(time * 8) * 0.12;
  const height = box.height * squash;
  fillBox(ctx, { x: box.x, y: bottom - 4, width: box.width, height: 4 }, COLORS.springBase, 2);
  for (let i = 0; i < 3; i++) {
    fillBox(ctx, { x: box.x + 6 + (i % 2) * 4, y: bottom - 4 - ((i + 1) * (height - 4)) / 4, width: box.width - 16, height: 2 }, COLORS.springCoil);
  }
  fillBox(ctx, { x: box.x - 2, y: bottom - height - 4, width: box.width + 4, height: 5 }, COLORS.springTop, 2);
}

// 굴러오는 돌덩이: 회색 큰 돌, 왼쪽으로 구르며 얼룩이 돈다
export function drawBoulder(ctx: DrawContext, box: Box, hit: boolean, courseX: number): void {
  'worklet';
  const radius = box.width / 2;
  const cx = box.x + radius;
  const cy = box.y + box.height - radius;
  fillCircle(ctx, { x: cx, y: cy, radius }, hit ? COLORS.spikeHit : COLORS.boulder);
  fillCircle(ctx, { x: cx - radius * 0.28, y: cy - radius * 0.3, radius: radius * 0.45 }, COLORS.boulderLight);
  const angle = courseX / radius;
  for (let i = 0; i < 3; i++) {
    const a = angle + (i * Math.PI * 2) / 3;
    fillCircle(ctx, { x: cx + Math.cos(a) * radius * 0.55, y: cy + Math.sin(a) * radius * 0.55, radius: 4 + i }, COLORS.boulderSpot);
  }
}
