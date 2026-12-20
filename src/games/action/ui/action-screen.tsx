import type { ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameTopBar } from '../../ui/game-top-bar';
import { GAME_TOP_BAR_HEIGHT, TopBarColors } from '../../ui/top-bar-colors';

type ActionScreenProps = {
  // 위 막대 가운데 상태 표시
  hud: ReactNode;
  onPause: (() => void) | null;
  // 스테이지 탭: 시작 전·일시정지·결과 때만 넘겨 받아 위 막대 아래에 겹쳐 보여 준다 (플레이 중에는 null)
  stagePicker: ReactNode | null;
  // 캔버스 아래 조작부 (버블 해달)
  bottom?: ReactNode;
  // 캔버스 영역 크기 (로드 레이서는 이 크기로 세계를 정한다)
  onCanvasLayout?: (event: LayoutChangeEvent) => void;
  // 캔버스와 그 위에 겹치는 안내·결과·일시정지
  children: ReactNode;
  // 가로 화면 (2026-12-21 도토리 대모험): 캔버스가 화면 전체를 채우고, 위 막대와 조작부(bottom)를 그 위에 겹친다
  landscape?: boolean;
};

// 액션 게임 전체화면 틀 (2026-12-18): 화면을 어두운 바탕으로 꽉 채우고, 맨 위에 위 막대를 겹친다.
// 게임판은 위 막대 아래부터 화면 끝까지 (위 막대가 적을 가리지 않게), 기기 아래 여백만큼 띄운다
export function ActionScreen({ hud, onPause, stagePicker, bottom, onCanvasLayout, children, landscape = false }: ActionScreenProps) {
  const insets = useSafeAreaInsets();
  const barHeight = insets.top + GAME_TOP_BAR_HEIGHT;
  if (landscape) {
    // 노치가 있는 옆쪽만큼 조작부·스테이지 탭을 안쪽으로 들인다 (위 막대는 GameTopBar가 직접)
    return (
      <View style={styles.container}>
        <View style={StyleSheet.absoluteFill} onLayout={onCanvasLayout}>
          {children}
        </View>
        {bottom && (
          <View
            style={[styles.overlayBottom, { paddingLeft: insets.left + 12, paddingRight: insets.right + 12, paddingBottom: Math.max(insets.bottom, 10) }]}
            pointerEvents="box-none">
            {bottom}
          </View>
        )}
        <GameTopBar hud={hud} onPause={onPause} />
        {stagePicker && <View style={[styles.stages, { top: barHeight, left: insets.left + 8, right: insets.right + 8 }]}>{stagePicker}</View>}
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <View style={[styles.body, { paddingTop: barHeight, paddingBottom: insets.bottom }]}>
        <View style={styles.canvasArea} onLayout={onCanvasLayout}>
          {children}
        </View>
        {bottom}
      </View>
      <GameTopBar hud={hud} onPause={onPause} />
      {stagePicker && <View style={[styles.stages, { top: barHeight }]}>{stagePicker}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TopBarColors.backdrop,
  },
  body: {
    flex: 1,
  },
  canvasArea: {
    flex: 1,
  },
  overlayBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  stages: {
    position: 'absolute',
    left: 8,
    right: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: TopBarColors.panel,
  },
});
