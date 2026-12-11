import type { Card } from './deck';

// 짝 맞추기 규칙 (화면과 무관한 순수 함수)

export type BoardState = {
  cards: readonly Card[];
  // 지금 앞면으로 열려 있고 아직 짝이 안 된 카드 번호 (0~2장)
  openIndexes: readonly number[];
  // 짝을 찾은 카드
  matched: readonly boolean[];
  // 시도 횟수 (두 번째 카드를 열 때마다 1회)
  attempts: number;
};

// 카드를 뒤집은 결과: 한 장만 열림 / 짝 맞음 / 짝 아님 / 마지막 짝까지 맞음
export type FlipOutcome = 'opened' | 'match' | 'mismatch' | 'cleared';

export function createBoardState(cards: readonly Card[]): BoardState {
  return { cards, openIndexes: [], matched: cards.map(() => false), attempts: 0 };
}

// 두 장이 열려 있으면(짝 아님 확인 중) 더 뒤집을 수 없다
export function canFlip(state: BoardState, index: number): boolean {
  return (
    index >= 0 &&
    index < state.cards.length &&
    state.openIndexes.length < 2 &&
    !state.matched[index] &&
    !state.openIndexes.includes(index)
  );
}

export function isCleared(state: BoardState): boolean {
  return state.matched.every(Boolean);
}

// 카드 한 장을 뒤집는다. 뒤집을 수 없으면 null.
export function flipCard(
  state: BoardState,
  index: number
): { state: BoardState; outcome: FlipOutcome } | null {
  if (!canFlip(state, index)) return null;
  if (state.openIndexes.length === 0) {
    return { state: { ...state, openIndexes: [index] }, outcome: 'opened' };
  }

  const first = state.openIndexes[0];
  const attempts = state.attempts + 1;
  if (state.cards[first].symbol !== state.cards[index].symbol) {
    // 짝이 아니면 두 장을 잠깐 보여 준 뒤 hideOpenCards로 덮는다
    return { state: { ...state, openIndexes: [first, index], attempts }, outcome: 'mismatch' };
  }

  const matched = state.matched.map((value, i) => value || i === first || i === index);
  const next: BoardState = { ...state, openIndexes: [], matched, attempts };
  return { state: next, outcome: isCleared(next) ? 'cleared' : 'match' };
}

// 짝이 아닌 두 장을 다시 덮는다
export function hideOpenCards(state: BoardState): BoardState {
  return { ...state, openIndexes: [] };
}

// 카드가 앞면으로 보여야 하는지
export function isFaceUp(state: BoardState, index: number): boolean {
  return state.matched[index] || state.openIndexes.includes(index);
}
