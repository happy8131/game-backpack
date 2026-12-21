import { fillBackground, fillBox, strokeLine, type DrawContext } from '../action/drawing';
import { COURT, NET_HEIGHT, TENNIS_WORLD_SIZE } from './physics';

// 하드 코트 색 (코트 종류별 색은 19-2c)
const APRON = '#2a5c8a';
const SURFACE = '#3b7fc2';
const LINE = '#f4f7fb';
const LINE_WIDTH = 2;
const NET_COLOR = '#1d232c';
const NET_TAPE = '#ffffff';

// 코트: 바깥 바닥, 코트 바닥, 단식 선·서비스 선·가운데 선
export function drawCourt(ctx: DrawContext): void {
  'worklet';
  fillBackground(ctx, TENNIS_WORLD_SIZE.width, TENNIS_WORLD_SIZE.height, APRON);
  fillBox(ctx, { x: COURT.left, y: COURT.top, width: COURT.right - COURT.left, height: COURT.bottom - COURT.top }, SURFACE);
  const corners = [
    [COURT.left, COURT.top, COURT.right, COURT.top],
    [COURT.left, COURT.bottom, COURT.right, COURT.bottom],
    [COURT.left, COURT.top, COURT.left, COURT.bottom],
    [COURT.right, COURT.top, COURT.right, COURT.bottom],
    [COURT.left, COURT.serviceTop, COURT.right, COURT.serviceTop],
    [COURT.left, COURT.serviceBottom, COURT.right, COURT.serviceBottom],
    [COURT.centerX, COURT.serviceTop, COURT.centerX, COURT.serviceBottom],
    // 끝줄 가운데 표시
    [COURT.centerX, COURT.top, COURT.centerX, COURT.top + 8],
    [COURT.centerX, COURT.bottom - 8, COURT.centerX, COURT.bottom],
  ];
  for (const [x1, y1, x2, y2] of corners) strokeLine(ctx, { x: x1, y: y1 }, { x: x2, y: y2 }, LINE, LINE_WIDTH);
}

// 네트: 위에서 보면 얇은 띠 (높이는 그림자처럼 살짝 위로 띄워 보인다)
export function drawNet(ctx: DrawContext): void {
  'worklet';
  const lift = NET_HEIGHT * 0.5;
  fillBox(ctx, { x: COURT.left - 14, y: COURT.netY - 2, width: COURT.right - COURT.left + 28, height: 4 }, 'rgba(0, 0, 0, 0.25)');
  fillBox(ctx, { x: COURT.left - 14, y: COURT.netY - lift - 2, width: COURT.right - COURT.left + 28, height: lift }, NET_COLOR);
  fillBox(ctx, { x: COURT.left - 14, y: COURT.netY - lift - 4, width: COURT.right - COURT.left + 28, height: 3 }, NET_TAPE);
  fillBox(ctx, { x: COURT.left - 18, y: COURT.netY - lift - 6, width: 5, height: lift + 8 }, '#c9ced6', 2);
  fillBox(ctx, { x: COURT.right + 13, y: COURT.netY - lift - 6, width: 5, height: lift + 8 }, '#c9ced6', 2);
}
