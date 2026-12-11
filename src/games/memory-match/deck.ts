// 카드 묶음 만들기: 그림 고르기, 두 장씩 넣고 섞기

// 카드 그림 (그림 소재가 준비되기 전까지 이모지 사용). 가장 큰 판(18쌍)보다 많아야 한다.
export const CARD_SYMBOLS = [
  '🍎', '🍌', '🍇', '🍓', '🍒', '🍑', '🍍', '🥝', '🍋',
  '🍉', '🥥', '🥕', '🌽', '🍄', '🌸', '🌻', '⭐', '🌙',
] as const;

export type CardSymbol = (typeof CARD_SYMBOLS)[number];

export type Card = {
  // 판 위에서 고유한 번호 (같은 그림 두 장을 구분)
  id: number;
  symbol: CardSymbol;
};

// 0 이상 1 미만의 난수를 돌려주는 함수 (테스트에서 고정값을 넣을 수 있게 받는다)
export type RandomSource = () => number;

// 피셔-예이츠 섞기 (원본은 바꾸지 않음)
function shuffle<T>(items: readonly T[], random: RandomSource): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 짝 수만큼 그림을 무작위로 골라 두 장씩 넣고 섞는다
export function createDeck(pairCount: number, random: RandomSource = Math.random): Card[] {
  if (pairCount > CARD_SYMBOLS.length) {
    throw new Error(`카드 그림이 부족합니다: ${pairCount}쌍 필요, ${CARD_SYMBOLS.length}개 있음`);
  }
  const symbols = shuffle(CARD_SYMBOLS, random).slice(0, pairCount);
  const cards = shuffle([...symbols, ...symbols], random);
  return cards.map((symbol, id) => ({ id, symbol }));
}
