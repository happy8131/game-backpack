import { Canvas, ClipOp, Picture, Skia } from '@shopify/react-native-skia';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';

import type { DrawContext } from './drawing';
import { startSkiaViewIdsFresh } from './skia-view-ids';
import type { TouchInput } from './touch-input';
import { fitViewport, screenToWorld, type Size } from './viewport';

// 이 파일을 처음 불러올 때(= 앱을 불러올 때 한 번) 캔버스 번호를 새로 시작한다 (skia-view-ids.ts 설명)
startSkiaViewIdsFresh();

export type GameCanvasProps<World> = {
  // 게임 세계 크기 (규칙 계산 단위). 화면 크기에 맞춰 비율을 유지한 채 늘리거나 줄인다.
  worldSize: Size;
  world: SharedValue<World>;
  input: SharedValue<TouchInput>;
  // 세계를 그리는 함수 (worklet). 좌표는 게임 세계 단위다.
  draw: (ctx: DrawContext, world: World) => void;
  // false면 터치를 받지 않는다 (일시정지 중 등)
  touchEnabled: boolean;
  // true면 세계 밖 여백에도 그린다 (테니스: 화면 비율이 달라 남는 양옆을 바깥 바닥으로 채움). 기본은 세계 밖을 자른다
  bleed?: boolean;
};

// 액션 게임 화면 (공통): Skia 캔버스에 매 프레임 세계를 그리고, 터치를 세계 좌표로 바꿔 input에 넣는다.
export function GameCanvas<World>({ worldSize, world, input, draw, touchEnabled, bleed = false }: GameCanvasProps<World>) {
  const screen = useSharedValue<Size>({ width: 0, height: 0 });
  // 판 크기를 안 뒤에만 캔버스를 만든다. 화면이 열리는 중 크기 0으로 만든 Skia 캔버스가
  // 앱을 새로 불러온 뒤 첫 진입에서 빈 화면으로 남던 문제 (2026-12-18)
  const [hasSize, setHasSize] = useState(false);
  const viewport = useDerivedValue(() => fitViewport(worldSize, screen.get()));

  const gesture = usePanGesture({
    enabled: touchEnabled,
    // 손가락을 대자마자 이동을 받는다
    minDistance: 0,
    onBegin: (event) => {
      const point = screenToWorld(viewport.get(), event.x, event.y);
      input.modify((value) => {
        'worklet';
        value.presses += 1;
        value.holding = true;
        value.x = point.x;
        value.y = point.y;
        return value;
      });
    },
    onUpdate: (event) => {
      const current = viewport.get();
      const point = screenToWorld(current, event.x, event.y);
      input.modify((value) => {
        'worklet';
        value.dragX += event.changeX / current.scale;
        value.dragY += event.changeY / current.scale;
        value.x = point.x;
        value.y = point.y;
        return value;
      });
    },
    onFinalize: () => {
      input.modify((value) => {
        'worklet';
        value.holding = false;
        return value;
      });
    },
  });

  // 세계가 바뀔 때마다 새로 그린다 (그릴 물체 수가 프레임마다 달라서 Picture 방식 사용)
  const picture = useDerivedValue(() => {
    const { width, height } = screen.get();
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height));
    const { scale, offsetX, offsetY } = viewport.get();
    canvas.save();
    canvas.translate(offsetX, offsetY);
    canvas.scale(scale, scale);
    // 세계 밖(여백)으로 삐져나온 그림은 자른다. bleed면 화면 끝까지 그린다
    if (bleed) {
      canvas.clipRect(Skia.XYWHRect(-offsetX / scale, -offsetY / scale, width / scale, height / scale), ClipOp.Intersect, true);
    } else {
      canvas.clipRect(Skia.XYWHRect(0, 0, worldSize.width, worldSize.height), ClipOp.Intersect, true);
    }
    const paint = Skia.Paint();
    paint.setAntiAlias(true);
    draw({ canvas, paint }, world.get());
    canvas.restore();
    return recorder.finishRecordingAsPicture();
  });



  return (
    <GestureDetector gesture={gesture}>
      <View
        style={styles.container}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          screen.set({ width, height });
          if (width > 0 && height > 0) setHasSize(true);
        }}>
        {hasSize && (
          <Canvas style={StyleSheet.absoluteFill}>
            <Picture picture={picture} />
          </Canvas>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
