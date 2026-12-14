import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { commonSounds, vibrate } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameCanvas } from '../game-canvas';
import { createTouchInput } from '../touch-input';
import { PauseButton } from '../ui/pause-button';
import { PauseOverlay } from '../ui/pause-overlay';
import { useGameLoop } from '../use-game-loop';
import { usePause } from '../use-pause';
import { drawSandbox } from './draw';
import { stepSandbox } from './step';
import { createSandboxWorld, SANDBOX_WORLD_SIZE, type SandboxEvent } from './world';

// 액션 게임 공통 기반 시험 화면 (개발 빌드에서만 열림, 14번 러너가 이 자리를 대신한다).
// 게임 반복, 드래그·누름 조작, 충돌 판정, 일시정지(앱 백그라운드 포함), 코드로 그리기를 한 번에 확인한다.
export function ActionSandboxGame() {
  const { t } = useI18n();
  const world = useSharedValue(createSandboxWorld());
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();
  const [hits, setHits] = useState(0);

  const handleEvents = (events: SandboxEvent[]) => {
    for (const event of events) {
      if (event === 'press') vibrate('selection');
      if (event === 'hit') {
        commonSounds.play('fail');
        vibrate('heavy');
        setHits((count) => count + 1);
      }
    }
  };

  useGameLoop({ world, input, step: stepSandbox, running: !paused, onEvents: handleEvents });

  const restart = () => {
    world.set(createSandboxWorld());
    setHits(0);
    resume();
  };

  return (
    <View style={styles.container}>
      <View style={styles.status}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
          {t('actionSandbox.hint')}
        </ThemedText>
        <ThemedText type="smallBold">{t('actionSandbox.hits', { count: hits })}</ThemedText>
        <PauseButton onPress={pause} />
      </View>
      <View style={styles.canvasArea}>
        <GameCanvas
          worldSize={SANDBOX_WORLD_SIZE}
          world={world}
          input={input}
          draw={drawSandbox}
          touchEnabled={!paused}
        />
        {paused && <PauseOverlay onResume={resume} onRestart={restart} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  hint: {
    flex: 1,
  },
  canvasArea: {
    flex: 1,
  },
});
