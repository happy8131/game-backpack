import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { CAR_HEIGHT, CAR_WIDTH, LEAN_SPEED } from './physics';
import type { RacerSprites } from './sprites';
import type { Car, Driver } from './world';

// 차 그리기 (worklet): 위에서 본 차에 운전사 동물 얼굴. 내 차는 빨간 차에 여우, AI는 운전사마다 색이 다르다.
// 옆으로 움직이면 앞바퀴가 그쪽으로 살짝 밀리고, 길 밖에서는 덜덜 떨린다
const GLASS = '#bfe6ff';
const WHEEL = '#222222';

type CarLook = { body: string; dark: string; face: string; light: string };

const LOOKS: Record<Driver, CarLook> = {
  fox: { body: '#e5484d', dark: '#b8343a', face: '#f28c28', light: '#ffe2c2' },
  // 토끼 차는 내 빨간 차와 헷갈리지 않게 분홍 대신 은색 (2026-12-18)
  rabbit: { body: '#ced4da', dark: '#8f979f', face: '#ffffff', light: '#ffc9de' },
  bear: { body: '#3b82c4', dark: '#2a5f91', face: '#8d5a34', light: '#d9b38c' },
  cat: { body: '#f2c94c', dark: '#c9a227', face: '#868e96', light: '#e9ecef' },
  panda: { body: '#2f9e44', dark: '#227a33', face: '#ffffff', light: '#222222' },
  frog: { body: '#8e4ec6', dark: '#6a35a0', face: '#69db7c', light: '#ffffff' },
};

// 운전사 얼굴: 동물마다 귀 모양이 다르다
function drawDriver(ctx: DrawContext, driver: Driver, look: CarLook, x: number, y: number): void {
  'worklet';
  if (driver === 'fox' || driver === 'cat') {
    fillPolygon(
      ctx,
      [
        [x - 7, y - 3],
        [x - 4, y - 10],
        [x - 1, y - 4],
      ],
      look.face
    );
    fillPolygon(
      ctx,
      [
        [x + 7, y - 3],
        [x + 4, y - 10],
        [x + 1, y - 4],
      ],
      look.face
    );
  } else if (driver === 'rabbit') {
    fillBox(ctx, { x: x - 5, y: y - 15, width: 3.5, height: 11 }, look.face, 2);
    fillBox(ctx, { x: x + 1.5, y: y - 15, width: 3.5, height: 11 }, look.face, 2);
  } else if (driver === 'bear' || driver === 'panda') {
    const ear = driver === 'panda' ? '#222222' : look.face;
    fillCircle(ctx, { x: x - 5, y: y - 5, radius: 3 }, ear);
    fillCircle(ctx, { x: x + 5, y: y - 5, radius: 3 }, ear);
  } else {
    // 개구리: 머리 위 눈 두 개
    fillCircle(ctx, { x: x - 4, y: y - 5, radius: 3 }, look.face);
    fillCircle(ctx, { x: x + 4, y: y - 5, radius: 3 }, look.face);
    fillCircle(ctx, { x: x - 4, y: y - 5.5, radius: 1.3 }, '#222222');
    fillCircle(ctx, { x: x + 4, y: y - 5.5, radius: 1.3 }, '#222222');
  }
  fillCircle(ctx, { x, y, radius: 6.5 }, look.face);
  if (driver === 'panda') {
    fillCircle(ctx, { x: x - 2.5, y: y - 1, radius: 1.8 }, look.light);
    fillCircle(ctx, { x: x + 2.5, y: y - 1, radius: 1.8 }, look.light);
  } else {
    fillCircle(ctx, { x, y: y - 2, radius: 3 }, look.light);
  }
}

// 부스터 불꽃과 속도선 (차 뒤쪽)
function drawBoostFlame(ctx: DrawContext, x: number, bottom: number, time: number): void {
  'worklet';
  const flicker = 6 + Math.sin(time * 60) * 3;
  fillPolygon(
    ctx,
    [
      [x - 8, bottom],
      [x + 8, bottom],
      [x, bottom + 14 + flicker],
    ],
    '#ff922b'
  );
  fillPolygon(
    ctx,
    [
      [x - 4, bottom],
      [x + 4, bottom],
      [x, bottom + 8 + flicker / 2],
    ],
    '#ffe066'
  );
  for (let index = 0; index < 4; index += 1) {
    const lineX = x + (index - 1.5) * 18;
    const lineY = bottom - 40 + ((time * 900 + index * 37) % 80);
    fillBox(ctx, { x: lineX, y: lineY, width: 2, height: 22 }, 'rgba(255, 255, 255, 0.55)');
  }
}

// 운전사 얼굴 그림 크기 (차 폭 26보다 조금 작게, 2026-12-21)
const DRIVER_FACE = 22;

export function drawCar(ctx: DrawContext, car: Car, screenY: number, time: number, sprites: RacerSprites): void {
  'worklet';
  const look = LOOKS[car.driver];
  // 부딪힌 뒤에는 깜빡이며 크게 흔들리고, 길 밖에서는 덜덜 떨린다
  if (car.hit > 0 && Math.sin(time * 40) > 0.3) return;
  const bump = car.hit > 0 ? Math.sin(time * 50) * 3 : 0;
  // 길 밖이면 크게, 갈림길 돌길이면 작게 덜덜 떨린다
  const rattle = car.offRoad ? 1.5 : car.rough ? 0.8 : 0;
  const shake = (rattle > 0 && car.speed > 20 ? Math.sin(time * 70) * rattle : 0) + bump;
  const x = car.x + shake;
  const top = screenY - CAR_HEIGHT / 2;
  const left = x - CAR_WIDTH / 2;
  const lean = Math.max(-1, Math.min(1, car.vx / LEAN_SPEED)) * 2;
  if (car.boost > 0) drawBoostFlame(ctx, x, top + CAR_HEIGHT, time);
  // 바퀴 (앞바퀴는 핸들 쪽으로 밀림)
  fillBox(ctx, { x: left - 4 + lean, y: top + 6, width: 5, height: 10 }, WHEEL, 2);
  fillBox(ctx, { x: left + CAR_WIDTH - 1 + lean, y: top + 6, width: 5, height: 10 }, WHEEL, 2);
  fillBox(ctx, { x: left - 4, y: top + CAR_HEIGHT - 16, width: 5, height: 10 }, WHEEL, 2);
  fillBox(ctx, { x: left + CAR_WIDTH - 1, y: top + CAR_HEIGHT - 16, width: 5, height: 10 }, WHEEL, 2);
  // 몸통, 앞 범퍼, 앞 유리
  fillBox(ctx, { x: left, y: top, width: CAR_WIDTH, height: CAR_HEIGHT }, look.body, 8);
  fillBox(ctx, { x: left + 3, y: top + 1, width: CAR_WIDTH - 6, height: 4 }, look.dark, 2);
  fillBox(ctx, { x: left + 4, y: top + 9, width: CAR_WIDTH - 8, height: 7 }, GLASS, 3);
  const face = sprites[`driver-${car.driver}`];
  if (face !== null) drawSprite(ctx, face, x, top + 23, DRIVER_FACE, DRIVER_FACE * (face.height() / face.width()));
  else drawDriver(ctx, car.driver, look, x, top + 22);
  // 뒤 날개
  fillBox(ctx, { x: left + 1, y: top + CAR_HEIGHT - 6, width: CAR_WIDTH - 2, height: 4 }, look.dark, 2);
}

// 내 차 표시 (worklet): 차 밑에 노란 빛 테두리, 차 위에 위아래로 통통 튀는 노란 화살표.
// AI 차 사이에서 내 차를 바로 찾을 수 있게 한다 (2026-12-18 사용자 의견)
const MARK = '#ffd43b';
const MARK_EDGE = '#5c4a00';

export function drawPlayerMarker(ctx: DrawContext, x: number, screenY: number, time: number): void {
  'worklet';
  const top = screenY - CAR_HEIGHT / 2;
  // 빛 테두리: 차보다 조금 큰 둥근 판 두 겹 (숨 쉬듯 커졌다 작아짐)
  const glow = 3 + Math.sin(time * 6) * 1.5;
  fillBox(
    ctx,
    { x: x - CAR_WIDTH / 2 - 4 - glow, y: top - 4 - glow, width: CAR_WIDTH + 8 + glow * 2, height: CAR_HEIGHT + 8 + glow * 2 },
    'rgba(255, 212, 59, 0.25)',
    12
  );
  fillBox(ctx, { x: x - CAR_WIDTH / 2 - 3, y: top - 3, width: CAR_WIDTH + 6, height: CAR_HEIGHT + 6 }, 'rgba(255, 212, 59, 0.55)', 10);
  // 화살표: 차 위에서 아래를 가리킴
  const tipY = top - 8 - Math.abs(Math.sin(time * 5)) * 6;
  fillPolygon(
    ctx,
    [
      [x - 10, tipY - 12],
      [x + 10, tipY - 12],
      [x, tipY + 1],
    ],
    MARK_EDGE
  );
  fillPolygon(
    ctx,
    [
      [x - 7.5, tipY - 10.5],
      [x + 7.5, tipY - 10.5],
      [x, tipY - 1],
    ],
    MARK
  );
}
