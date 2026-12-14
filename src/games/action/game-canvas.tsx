import { Canvas, ClipOp, Picture, Skia } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';

import type { DrawContext } from './drawing';
import type { TouchInput } from './touch-input';
import { fitViewport, screenToWorld, type Size } from './viewport';

export type GameCanvasProps<World> = {
  // 게임 세계 크기 (규칙 계산 단위). 화면 크기에 맞춰 비율을 유지한 채 늘리거나 줄인다.
  worldSize: Size;
  world: SharedValue<World>;
  input: SharedValue<TouchInput>;
  // 세계를 그리는 함수 (worklet). 좌표는 게임 세계 단위다.
  draw: (ctx: DrawContext, world: World) => void;
  // false면 터치를 받지 않는다 (일시정지 중 등)
  touchEnabled: boolean;
};

// 액션 게임 화면 (공통): Skia 캔버스에 매 프레임 세계를 그리고, 터치를 세계 좌표로 바꿔 input에 넣는다.
export function GameCanvas<World>({ worldSize, world, input, draw, touchEnabled }: GameCanvasProps<World>) {
  const screen = useSharedValue<Size>({ width: 0, height: 0 });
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
    // 세계 밖(여백)으로 삐져나온 그림은 자른다
    canvas.clipRect(Skia.XYWHRect(0, 0, worldSize.width, worldSize.height), ClipOp.Intersect, true);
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
        }}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Picture picture={picture} />
        </Canvas>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
