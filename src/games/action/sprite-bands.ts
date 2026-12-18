import { BlendMode, Skia, type SkImage } from '@shopify/react-native-skia';

import type { DrawContext } from './drawing';
import type { SpriteOptions } from './sprites';

// 그림 한 장을 얇은 띠로 잘라 띠마다 조금씩 밀어 그린다 (액션 게임 공통, worklet, 2026-12-19).
// 그림을 새로 만들지 않고 촉수 출렁임·날개 퍼덕임·꼬리 헤엄 같은 움직임을 낸다.
// 띠 위치 s는 그림 기준 0~1 (가로 띠는 위→아래, 세로 띠는 왼쪽→오른쪽). 뒤집어 그려도 그림 기준 그대로다
export type BandWave = {
  // sway: 가로 띠를 좌우로 (아래로 갈수록 크게, 촉수)
  // flap: 세로 띠를 위아래로 (양 끝으로 갈수록 크게, 날개)
  // swim: 세로 띠를 위아래로 (왼쪽 꼬리 쪽일수록 크게, 물고기. 그림이 오른쪽을 봐서 꼬리가 왼쪽)
  kind: 'sway' | 'flap' | 'swim';
  // 띠 개수
  count: number;
  // 가장 많이 밀리는 거리 (그려지는 크기 기준)
  amp: number;
  // 움직임 시간 (라디안)
  phase: number;
  // 물결이 띠를 따라 늦게 전해지는 정도 (sway·swim)
  wave?: number;
};

// 띠가 밀리는 거리
function bandOffset(wave: BandWave, s: number): number {
  'worklet';
  const lag = wave.wave ?? 0;
  if (wave.kind === 'sway') return wave.amp * s * s * Math.sin(wave.phase - s * lag);
  if (wave.kind === 'flap') return -wave.amp * Math.pow(Math.abs(s * 2 - 1), 1.5) * Math.sin(wave.phase);
  return wave.amp * Math.pow(1 - s, 1.5) * Math.sin(wave.phase + s * lag);
}

// (x, y)를 가운데로 width × height 크기로, 띠마다 밀어 그린다. 옵션은 drawSprite와 같다 (source 제외)
export function drawSpriteBands(
  ctx: DrawContext,
  image: SkImage,
  x: number,
  y: number,
  width: number,
  height: number,
  wave: BandWave,
  options: SpriteOptions = {}
): void {
  'worklet';
  const { canvas, paint } = ctx;
  const { rotation = 0, alpha = 1, tint, tintAlpha = 0, flipX = false } = options;
  const rows = wave.kind === 'sway';
  const imageWidth = image.width();
  const imageHeight = image.height();
  const left = x - width / 2;
  const top = y - height / 2;
  // 띠 사이 틈이 비치지 않게 조금 겹친다
  const overlap = 0.6;
  canvas.save();
  if (rotation !== 0) canvas.rotate((rotation * 180) / Math.PI, x, y);
  if (flipX) {
    canvas.translate(x, 0);
    canvas.scale(-1, 1);
    canvas.translate(-x, 0);
  }
  const tinted = tint !== undefined && tintAlpha > 0;
  const tintFilter = tinted ? Skia.ColorFilter.MakeBlend(Skia.Color(tint), BlendMode.SrcIn) : null;
  paint.setColor(Skia.Color('#ffffff'));
  for (let index = 0; index < wave.count; index += 1) {
    const s = (index + 0.5) / wave.count;
    const offset = bandOffset(wave, s);
    const from = index / wave.count;
    const to = (index + 1) / wave.count;
    const src = rows
      ? Skia.XYWHRect(0, from * imageHeight, imageWidth, (to - from) * imageHeight)
      : Skia.XYWHRect(from * imageWidth, 0, (to - from) * imageWidth, imageHeight);
    const dst = rows
      ? Skia.XYWHRect(left + offset, top + from * height, width, (to - from) * height + overlap)
      : Skia.XYWHRect(left + from * width, top + offset, (to - from) * width + overlap, height);
    paint.setAlphaf(alpha);
    canvas.drawImageRect(image, src, dst, paint);
    if (tintFilter) {
      paint.setColorFilter(tintFilter);
      paint.setAlphaf(alpha * tintAlpha);
      canvas.drawImageRect(image, src, dst, paint);
      paint.setColorFilter(null);
    }
  }
  paint.setAlphaf(1);
  canvas.restore();
}
