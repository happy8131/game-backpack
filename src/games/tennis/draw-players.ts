import { fillCircle, strokeCircle, strokeLine, type DrawContext } from '../action/drawing';
import { fillShadow } from './draw-ball';
import { PLAYER_RADIUS, SWING_TIME } from './physics';
import type { Player, Side } from './world';

// 선수 색 (그림은 19-2c): 나 빨강, 상대 파랑
const COLORS = {
  me: { shirt: '#e5484d', edge: '#8f1d22', skin: '#f2c9a0', hair: '#5a3825' },
  ai: { shirt: '#2f6fd6', edge: '#163a73', skin: '#e9b98d', hair: '#2b2b2b' },
} as const;
const RACKET = '#2b2f36';
const STRINGS = 'rgba(255, 255, 255, 0.55)';
const RACKET_LENGTH = 21;

// 라켓 각도 (화면 기준 라디안): 나는 오른쪽 위에 들고, 휘두르면 오른쪽 아래(뒤)에서 왼쪽 위(앞)로.
// 상대는 반대로 돌려서 (아래를 봄)
function racketAngle(player: Player, side: Side): number {
  'worklet';
  let angle = -0.6;
  if (player.swing > 0) {
    const progress = 1 - player.swing / SWING_TIME;
    angle = 0.7 - progress * 3.1;
  }
  return side === 'me' ? angle : angle + Math.PI;
}

// 선수 하나: 그림자, 라켓, 몸, 머리
export function drawPlayer(ctx: DrawContext, player: Player, side: Side): void {
  'worklet';
  const color = COLORS[side];
  fillShadow(ctx, player.x, player.y + 4, PLAYER_RADIUS * 2.2, PLAYER_RADIUS * 1.2, 0.3);
  const angle = racketAngle(player, side);
  const handX = player.x + Math.cos(angle) * PLAYER_RADIUS * 0.8;
  const handY = player.y + Math.sin(angle) * PLAYER_RADIUS * 0.8;
  const headX = player.x + Math.cos(angle) * RACKET_LENGTH;
  const headY = player.y + Math.sin(angle) * RACKET_LENGTH;
  strokeLine(ctx, { x: handX, y: handY }, { x: headX, y: headY }, RACKET, 3);
  fillCircle(ctx, { x: headX + Math.cos(angle) * 6, y: headY + Math.sin(angle) * 6, radius: 7 }, STRINGS);
  strokeCircle(ctx, { x: headX + Math.cos(angle) * 6, y: headY + Math.sin(angle) * 6, radius: 7 }, RACKET, 2.5);
  fillCircle(ctx, { x: player.x, y: player.y, radius: PLAYER_RADIUS + 1.5 }, color.edge);
  fillCircle(ctx, { x: player.x, y: player.y, radius: PLAYER_RADIUS }, color.shirt);
  const facing = side === 'me' ? -1 : 1;
  fillCircle(ctx, { x: player.x, y: player.y + facing * 2, radius: 7.5 }, color.skin);
  fillCircle(ctx, { x: player.x, y: player.y - facing * 1, radius: 6 }, color.hair);
}
