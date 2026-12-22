import { distanceToLine, landedIn } from './ball';
import { IN_CALL_DISTANCE } from './physics';
import { gameWinner } from './score';
import type { PointReason, Side, TennisEvent, TennisWorld } from './world';

function otherSide(side: Side): Side {
  'worklet';
  return side === 'me' ? 'ai' : 'me';
}

// 한 점이 끝났다: 점수를 올리고, 게임을 땄으면 게임 수를 올린 뒤 잠깐 멈춘다
export function endPoint(world: TennisWorld, winner: Side, reason: PointReason, events: TennisEvent[]): void {
  'worklet';
  if (world.phase !== 'rally') return;
  world.ball.dead = true;
  const score = world.score;
  if (winner === 'me') {
    score.mePoints += 1;
    score.meTotal += 1;
  } else {
    score.aiPoints += 1;
    score.aiTotal += 1;
  }
  score.pointNumber += 1;
  const game = gameWinner(score);
  let set: Side | null = null;
  if (game) {
    if (game === 'me') score.meGames += 1;
    else score.aiGames += 1;
    score.mePoints = 0;
    score.aiPoints = 0;
    // 세트에 필요한 게임을 먼저 따면 그 세트를 따고 게임 수는 다시 0부터
    const perSet = world.config.gamesPerSet;
    if (score.meGames >= perSet || score.aiGames >= perSet) {
      set = score.meGames >= perSet ? 'me' : 'ai';
      if (set === 'me') score.meSets += 1;
      else score.aiSets += 1;
      score.meGames = 0;
      score.aiGames = 0;
    }
  }
  world.phase = 'pointOver';
  world.phaseTime = 0;
  world.aiChasing = false;
  events.push({ type: 'point', winner, reason, score: { ...score }, gameWinner: game, setWinner: set });
}

// 서브가 서비스 박스 밖이나 네트: 첫 서브면 폴트(세컨드 서브), 세컨드 서브면 더블 폴트로 서버 실점
function serveFault(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  const server = world.ball.lastHitter;
  if (world.serveTry === 0) {
    world.ball.dead = true;
    world.faultPending = true;
    world.phase = 'pointOver';
    world.phaseTime = 0;
    world.aiChasing = false;
    events.push({ type: 'fault', server });
    return;
  }
  endPoint(world, otherSide(server), 'doubleFault', events);
}

// 공이 튀었을 때: 친 뒤 처음 튄 자리가 밖이면 아웃(친 쪽 실점), 받는 쪽에서 두 번 튀면 받는 쪽 실점
export function handleBounce(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  const ball = world.ball;
  if (ball.dead) return;
  ball.bounces += 1;
  if (ball.bounces === 1) {
    const inside = landedIn(ball, ball.x, ball.y);
    world.mark = { x: ball.x, y: ball.y, age: 0, out: !inside };
    events.push({ type: 'bounce', out: !inside, closeIn: inside && distanceToLine(ball, ball.x, ball.y) <= IN_CALL_DISTANCE });
    if (!inside) {
      if (ball.serve) serveFault(world, events);
      else endPoint(world, otherSide(ball.lastHitter), 'out', events);
    }
    return;
  }
  events.push({ type: 'bounce', out: false, closeIn: false });
  endPoint(world, ball.lastHitter, 'missed', events);
}

// 네트에 걸리면 친 쪽 실점
export function handleNet(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  if (world.ball.dead) return;
  events.push({ type: 'net' });
  if (world.ball.serve && world.ball.bounces === 0) serveFault(world, events);
  else endPoint(world, otherSide(world.ball.lastHitter), 'net', events);
}
