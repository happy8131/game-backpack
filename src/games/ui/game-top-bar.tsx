import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';

import { ExitButton } from './exit-button';
import { SoundToggle } from './sound-toggle';
import { TopBarButton } from './top-bar-button';
import { GAME_TOP_BAR_HEIGHT } from './top-bar-colors';

type GameTopBarProps = {
  // 가운데 상태 표시 (스테이지, 하트, 점수 등)
  hud?: ReactNode;
  // 진행 중에만 일시정지 버튼을 보여 준다
  onPause?: (() => void) | null;
};

// 게임 화면 위 막대 (2026-12-18 전체화면 개편, 모든 게임 공통): 화면 맨 위에 겹쳐 놓는다.
// 왼쪽 나가기, 가운데 상태 표시, 오른쪽 소리 켜기/끄기와 일시정지. 기기 노치만큼 아래로 내린다 (가로 화면에서는 옆으로도 들인다)
export function GameTopBar({ hud, onPause }: GameTopBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: insets.top + GAME_TOP_BAR_HEIGHT, paddingLeft: 10 + insets.left, paddingRight: 10 + insets.right }]} pointerEvents="box-none">
      <ExitButton />
      <View style={styles.hud} pointerEvents="none">
        {hud}
      </View>
      <View style={styles.right}>
        <SoundToggle />
        {onPause && <TopBarButton icon="⏸" label={t('action.pause')} onPress={onPause} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },
  hud: {
    flex: 1,
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    gap: 6,
    // 일시정지 버튼이 있다 없다 해도 가운데가 흔들리지 않게 나가기 버튼만큼 자리를 잡는다
    minWidth: 78,
    justifyContent: 'flex-end',
  },
});
