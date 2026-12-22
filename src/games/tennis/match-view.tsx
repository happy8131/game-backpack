import { useCallback } from 'react';

import { useI18n } from '@/i18n';

import type { DrawContext } from '../action/drawing';
import { GameCanvas } from '../action/game-canvas';
import { useSkiaImages } from '../action/use-skia-images';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { ControlPad } from './control-pad';
import { drawTennisWorld } from './draw';
import { MatchPointBanner } from './match-point-banner';
import { MatchResultPanel } from './match-result-panel';
import { TENNIS_WORLD_SIZE } from './physics';
import { PointBanner } from './point-banner';
import { callPoints } from './score';
import { ServeHint } from './serve-hint';
import { ServeToastView } from './serve-toast';
import { UmpireBubble } from './umpire-bubble';
import { TENNIS_SPRITE_SOURCES } from './sprites';
import { useTennisMatch, type MatchOutcome } from './use-tennis';
import type { MatchConfig, TennisWorld } from './world';

type MatchViewProps = {
  config: MatchConfig;
  // 위 막대 윗줄 (예: "동네 대회 · 8강 · vs Mateo Bell")
  title: string;
  // 경기가 끝난 뒤 결과 창 버튼 (대회: 계속, 연습: 다시 하기면 null)
  onDone: ((outcome: MatchOutcome) => void) | null;
};

// 테니스 경기 화면: 위 막대에 게임 수·점수, 가운데 코트(캔버스), 아래 조이스틱·치기 버튼
export function MatchView({ config, title, onDone }: MatchViewProps) {
  const { t } = useI18n();
  const game = useTennisMatch(config);
  // 그림은 로딩 화면에서 미리 불러 둔다. 혹시 아직이면 다 불러올 때까지 코트를 비워 둔다
  const { images: sprites, ready } = useSkiaImages(TENNIS_SPRITE_SOURCES);
  const draw = useCallback(
    (ctx: DrawContext, world: TennisWorld) => {
      'worklet';
      if (!ready) return;
      drawTennisWorld(ctx, world, sprites);
    },
    [sprites, ready]
  );

  const { score } = game;
  const call = callPoints(score.mePoints, score.aiPoints);
  const pointsText =
    call.kind === 'deuce'
      ? t('tennis.deuce')
      : call.kind === 'advantage'
        ? t(call.side === 'me' ? 'tennis.advantageMe' : 'tennis.advantageOpponent')
        : `${call.me} : ${call.ai}`;
  const setsText = t('tennis.sets', { me: score.meSets, ai: score.aiSets });
  const gamesText = t('tennis.games', { me: score.meGames, ai: score.aiGames });
  const notice = game.notice;
  const noticeDetail = notice
    ? notice.detail
      ? t(notice.detail)
      : notice.setWinner
      ? t(notice.setWinner === 'me' ? 'tennis.setMe' : 'tennis.setOpponent')
      : notice.gameWinner
        ? t(notice.gameWinner === 'me' ? 'tennis.gameMe' : 'tennis.gameOpponent')
        : pointsText
    : '';
  const result = game.result;

  return (
    <ActionScreen
      hud={<ActionHud title={title} detail={`${setsText} · ${gamesText} · ${pointsText}`} />}
      onPause={game.phase !== 'matchOver' && !game.paused ? game.pause : null}
      stagePicker={null}
      bottom={<ControlPad input={game.input} />}>
      <GameCanvas worldSize={TENNIS_WORLD_SIZE} world={game.world} input={game.input} draw={draw} touchEnabled={false} bleed />
      {game.matchPoint && (
        <MatchPointBanner
          key={`match-point-${game.matchPointKey}`}
          title={t('tennis.matchPoint')}
          detail={t(game.matchPoint === 'me' ? 'tennis.matchPointMe' : 'tennis.matchPointOpponent')}
          mine={game.matchPoint === 'me'}
        />
      )}
      {game.phase === 'serve' && game.server === 'me' && <ServeHint text={t('tennis.serveHint')} />}
      {game.serveToast && <ServeToastView key={`serve-${game.serveToast.key}`} quality={game.serveToast.quality} />}
      {game.inCall > 0 && game.phase === 'rally' && <UmpireBubble key={`in-${game.inCall}`} text={t('tennis.umpire.in')} />}
      {notice && game.phase === 'pointOver' && (
        <UmpireBubble key={`umpire-${notice.key}`} text={notice.umpireCall ? t(notice.umpireCall) : pointsText} />
      )}
      {notice && game.phase === 'pointOver' && (
        <PointBanner key={`notice-${notice.key}`} title={t(notice.title)} detail={noticeDetail} good={notice.good} />
      )}
      {result && (
        <MatchResultPanel
          key={`result-${game.roundNumber}`}
          won={result.won}
          meSets={result.meSets}
          aiSets={result.aiSets}
          buttonLabel={t(onDone ? 'tennis.continue' : 'stages.restart')}
          onPress={onDone ? () => onDone(result) : game.restart}
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
