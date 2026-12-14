// 시드가 같으면 늘 같은 순서로 나오는 난수 (스테이지마다 항상 같은 문제·코스를 만들기 위해 사용, 불 끄기·러너 공통)

// 0 이상 1 미만의 난수를 돌려주는 함수
export type RandomSource = () => number;

// mulberry32: 짧고 고르게 섞이는 32비트 난수 생성기
export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// 글자(스테이지 id)를 시드 숫자로 바꾼다 (FNV-1a)
export function hashSeed(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
