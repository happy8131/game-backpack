import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameCanvas } from '../action/game-canvas';
import { HeartHud } from '../action/ui/heart-hud';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { StartHint } from '../action/ui/start-hint';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { StagePicker } from '../ui/stage-picker';
import { BossHintBanner } from './boss-hint-banner';
import { BossWarningBanner } from './boss-warning-banner';
import { drawSkyShooterWorld } from './draw';
import { MAX_HEARTS, SKY_WORLD_SIZE } from './physics';
import { skyShooterSounds } from './sounds';
import { ScoreBar } from './score-bar';
import { SpecialButton } from './special-button';
import { DEV_UNLOCK_ALL_STAGES, SKY_SHOOTER_MAX_STARS, SKY_SHOOTER_STAGES } from './stages';
import { useSkyShooter } from './use-sky-shooter';

// 보스 폭발과 색종이를 잠깐 본 뒤 클리어 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 1400;
// 격추되는 모습을 본 뒤 실패 패널을 띄운다
const FAIL_PANEL_DELAY_MS = 900;

// 비행기 슈팅 화면: 위에 스테이지 탭과 상태 줄, 아래를 꽉 채운 캔버스, 그 위에 안내·결과·일시정지
export function SkyShooterGame() {
  useSoundSet(skyShooterSounds);
  const game = useSkyShooter();
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <StagePicker
          stages={SKY_SHOOTER_STAGES}
          stageId={game.stage.id}
          bestResults={game.bestResults}
          onSelect={game.selectStage}
          getLabel={(_, number) => `${number}`}
          getAccessibilityLabel={(_, number, stars) => t('skyShooter.stageOption', { number, stars })}
          maxStars={SKY_SHOOTER_MAX_STARS}
          unlockAll={DEV_UNLOCK_ALL_STAGES}
        />
        <HeartHud
          stageNumber={game.stageNumber}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('skyShooter.heartsLabel', { count: game.hearts })}
          onPause={game.phase === 'running' && !game.paused ? game.pause : null}
        />
        <ScoreBar score={game.score} retriesLeft={game.retriesLeft} />
      </View>
      <View style={styles.canvasArea}>
        <GameCanvas
          worldSize={SKY_WORLD_SIZE}
          world={game.world}
          input={game.input}
          draw={drawSkyShooterWorld}
          touchEnabled={!game.paused && (game.phase === 'ready' || game.phase === 'running')}
        />
        {game.phase === 'running' && !game.paused && <SpecialButton input={game.input} ready={game.specialReady} />}
        {game.phase === 'ready' && (
          <StartHint
            key={game.roundNumber}
            title={t('skyShooter.tapToStart')}
            controls={t('skyShooter.controls')}
          />
        )}
        {game.phase === 'running' && game.warningCount > 0 && <BossWarningBanner key={`warning-${game.warningCount}`} />}
        {game.phase === 'running' && game.hintCount > 0 && (
          <BossHintBanner key={`hint-${game.hintCount}`} text={t('skyShooter.carrierHint')} />
        )}
        {game.phase === 'cleared' && game.result && (
          <ClearPanel
            stars={game.result.stars}
            maxStars={SKY_SHOOTER_MAX_STARS}
            detail={t('skyShooter.resultDetail', { score: game.result.score, count: game.result.hits })}
            onRestart={game.restart}
            onNextStage={game.goToNextStage}
            delayMs={CLEAR_PANEL_DELAY_MS}
          />
        )}
        {game.phase === 'failed' &&
          (game.gameOver ? (
            // 다시하기를 다 쓰고 또 실패: 기록이 지워졌고 1단계부터
            <FailPanel
              icon="💀"
              title={t('skyShooter.gameOver')}
              hint={t('skyShooter.gameOverHint')}
              onRetry={game.restartFromFirst}
              retryLabel={t('skyShooter.restartFromFirst')}
              delayMs={FAIL_PANEL_DELAY_MS}
            />
          ) : (
            <FailPanel
              icon="💥"
              title={t('skyShooter.failed')}
              hint={t(game.retriesShown === 1 ? 'skyShooter.lastChanceHint' : 'skyShooter.failedHint')}
              onRetry={game.restart}
              retryLabel={t('skyShooter.retryWithCount', { count: game.retriesShown })}
              delayMs={FAIL_PANEL_DELAY_MS}
            />
          ))}
        {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restartFromPause ?? undefined} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
  top: {
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  canvasArea: {
    flex: 1,
  },
});
