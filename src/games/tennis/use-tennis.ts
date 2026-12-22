import { useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import type { MessageKey } from '@/i18n';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { playTennisFeedback } from './feedback';
import { stepTennis } from './step';
import { createTennisWorld, type MatchConfig, type PointReason, type Score, type ServeQuality, type Side, type TennisEvent, type TennisPhase } from './world';

// 한 점이 끝난 뒤 띄울 글자 (번역 키와 값)
export type PointNotice = {
  key: number;
  title: MessageKey;
  // 아래 줄 글자를 정해 줄 때 (폴트 = 세컨드 서브). 없으면 점수·게임·세트
  detail: MessageKey | null;
  good: boolean;
  // 심판 말풍선 (2026-12-23): 아웃·네트·폴트·더블 폴트는 그 말, null이면 점수를 부른다
  umpireCall: MessageKey | null;
  gameWinner: Side | null;
  setWinner: Side | null;
};

export type MatchOutcome = { won: boolean; meSets: number; aiSets: number; meTotal: number; aiTotal: number };

// 서브가 맞은 곳 글자 (내 서브만, 잠깐 보였다 사라진다)
export type ServeToast = { key: number; quality: ServeQuality };

type MatchState = {
  number: number;
  serveToast: ServeToast | null;
  // 심판 "인!" (선 가까이 들어간 공). 숫자가 바뀌면 말풍선을 새로 띄운다. 0이면 없음
  inCall: number;
  phase: TennisPhase;
  server: Side;
  // 이번 점이 매치 포인트면 그 쪽 (서브 전에 알림)
  matchPoint: Side | null;
  matchPointKey: number;
  score: Score;
  notice: PointNotice | null;
  result: MatchOutcome | null;
};

const EMPTY_SCORE: Score = { mePoints: 0, aiPoints: 0, meGames: 0, aiGames: 0, meSets: 0, aiSets: 0, pointNumber: 0, meTotal: 0, aiTotal: 0 };

function createMatchState(number: number): MatchState {
  return { number, serveToast: null, inCall: 0, phase: 'serve', server: 'me', matchPoint: null, matchPointKey: 0, score: EMPTY_SCORE, notice: null, result: null };
}

// 점이 끝난 까닭과 이긴 쪽으로 글자 고르기
function noticeTitle(winner: Side, reason: PointReason): MessageKey {
  if (winner === 'me') return reason === 'missed' ? 'tennis.pointWon' : reason === 'out' ? 'tennis.opponentOut' : 'tennis.opponentNet';
  return reason === 'missed' ? 'tennis.pointLost' : reason === 'out' ? 'tennis.out' : 'tennis.net';
}

// 심판이 외치는 말: 상대가 못 받은 점은 점수를 부른다(null)
function umpireCallFor(reason: PointReason): MessageKey | null {
  if (reason === 'out') return 'tennis.umpire.out';
  if (reason === 'net') return 'tennis.umpire.net';
  if (reason === 'doubleFault') return 'tennis.umpire.doubleFault';
  return null;
}

// 더블 폴트는 서버 쪽으로 글자를 고른다
function pointTitle(winner: Side, reason: PointReason): MessageKey {
  if (reason === 'doubleFault') return winner === 'me' ? 'tennis.opponentDoubleFault' : 'tennis.doubleFault';
  return noticeTitle(winner, reason);
}

// 테니스 경기 한 판 진행 상태: 게임 반복, 사건 처리(점수·글자·결과), 일시정지, 처음부터
export function useTennisMatch(config: MatchConfig) {
  const [match, setMatch] = useState<MatchState>(() => createMatchState(0));
  const world = useSharedValue(createTennisWorld(config));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();
  const effectivePaused = paused && match.phase !== 'matchOver';

  const handleEvents = (events: TennisEvent[]) => {
    for (const event of events) {
      playTennisFeedback(event);
      switch (event.type) {
        case 'serveTurn':
          setMatch((current) => ({
            ...current,
            phase: 'serve',
            server: event.server,
            matchPoint: event.matchPoint,
            matchPointKey: current.matchPointKey + (event.matchPoint ? 1 : 0),
          }));
          break;
        case 'bounce':
          if (event.closeIn) setMatch((current) => ({ ...current, inCall: current.inCall + 1 }));
          break;
        case 'hit':
          if (event.serve) {
            const quality = event.side === 'me' ? event.quality : null;
            setMatch((current) => ({
              ...current,
              phase: 'rally',
              serveToast: quality ? { key: (current.serveToast?.key ?? 0) + 1, quality } : current.serveToast,
            }));
          }
          break;
        case 'fault':
          setMatch((current) => ({
            ...current,
            phase: 'pointOver',
            notice: {
              key: (current.notice?.key ?? 0) + 1,
              title: 'tennis.fault',
              detail: 'tennis.secondServe',
              good: event.server !== 'me',
              umpireCall: 'tennis.umpire.fault',
              gameWinner: null,
              setWinner: null,
            },
          }));
          break;
        case 'point':
          setMatch((current) => ({
            ...current,
            phase: 'pointOver',
            score: event.score,
            notice: {
              key: (current.notice?.key ?? 0) + 1,
              title: pointTitle(event.winner, event.reason),
              detail: null,
              good: event.winner === 'me',
              umpireCall: umpireCallFor(event.reason),
              gameWinner: event.gameWinner,
              setWinner: event.setWinner,
            },
          }));
          break;
        case 'matchEnd':
          setMatch((current) => ({
            ...current,
            phase: 'matchOver',
            result: { won: event.won, meSets: event.meSets, aiSets: event.aiSets, meTotal: event.meTotal, aiTotal: event.aiTotal },
          }));
          break;
        default:
          break;
      }
    }
  };

  useGameLoop({
    world,
    input,
    step: stepTennis,
    running: !effectivePaused && match.phase !== 'matchOver',
    onEvents: handleEvents,
  });

  // 같은 경기를 처음부터 (일시정지 "처음부터", 연습 경기 "다시 하기")
  const restart = () => {
    world.set(createTennisWorld(config));
    input.set(createTouchInput());
    setMatch((current) => createMatchState(current.number + 1));
    resume();
  };

  return {
    world,
    input,
    phase: match.phase,
    server: match.server,
    matchPoint: match.phase === 'serve' ? match.matchPoint : null,
    matchPointKey: match.matchPointKey,
    score: match.score,
    notice: match.notice,
    serveToast: match.serveToast,
    inCall: match.inCall,
    result: match.result,
    roundNumber: match.number,
    paused: effectivePaused,
    pause,
    resume,
    restart,
  };
}
