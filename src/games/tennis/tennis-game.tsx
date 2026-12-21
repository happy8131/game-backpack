import { useCallback } from 'react';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import type { DrawContext } from '../action/drawing';
import { GameCanvas } from '../action/game-canvas';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { ControlPad } from './control-pad';
import { drawTennisWorld } from './draw';
import { MatchResultPanel } from './match-result-panel';
import { TENNIS_WORLD_SIZE } from './physics';
import { MatchPointBanner } from './match-point-banner';
import { PointBanner } from './point-banner';
import { callPoints } from './score';
import { ServeHint } from './serve-hint';
import { tennisSounds } from './sounds';
import { useTennis } from './use-tennis';
import type { TennisWorld } from './world';

// 테니스 화면 (19-2a 연습 경기): 위 막대에 게임 수·점수, 가운데 코트(캔버스), 아래 조이스틱·치기 버튼.
// 스테이지 탭은 쓰지 않는다 (대회 화면은 19-2b)
export function TennisGame() {
  useSoundSet(tennisSounds);
  const { t } = useI18n();
  const game = useTennis();
  const draw = useCallback((ctx: DrawContext, world: TennisWorld) => {
    'worklet';
    drawTennisWorld(ctx, world);
  }, []);

  const { score } = game;
  const call = callPoints(score.mePoints, score.aiPoints);
  const pointsText =
    call.kind === 'deuce'
      ? t('tennis.deuce')
      : call.kind === 'advantage'
        ? t(call.side === 'me' ? 'tennis.advantageMe' : 'tennis.advantageOpponent')
        : `${call.me} : ${call.ai}`;
  const gamesText = t('tennis.games', { me: score.meGames, ai: score.aiGames });
  const notice = game.notice;
  const noticeDetail = notice
    ? notice.gameWinner
      ? t(notice.gameWinner === 'me' ? 'tennis.gameMe' : 'tennis.gameOpponent')
      : pointsText
    : '';

  return (
    <ActionScreen
      hud={<ActionHud title={t('tennis.practice')} detail={`${gamesText} · ${pointsText}`} />}
      onPause={game.phase !== 'matchOver' && !game.paused ? game.pause : null}
      stagePicker={null}
      bottom={<ControlPad input={game.input} />}>
      <GameCanvas worldSize={TENNIS_WORLD_SIZE} world={game.world} input={game.input} draw={draw} touchEnabled={false} />
      {game.matchPoint && (
        <MatchPointBanner
          key={game.matchPointKey}
          title={t('tennis.matchPoint')}
          detail={t(game.matchPoint === 'me' ? 'tennis.matchPointMe' : 'tennis.matchPointOpponent')}
          mine={game.matchPoint === 'me'}
        />
      )}
      {game.phase === 'serve' && game.server === 'me' && <ServeHint text={t('tennis.serveHint')} />}
      {notice && game.phase === 'pointOver' && (
        <PointBanner key={notice.key} title={t(notice.title)} detail={noticeDetail} good={notice.good} />
      )}
      {game.result && (
        <MatchResultPanel
          key={game.roundNumber}
          won={game.result.won}
          meGames={game.result.meGames}
          aiGames={game.result.aiGames}
          onRestart={game.restart}
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
