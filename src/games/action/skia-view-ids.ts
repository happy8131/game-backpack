import { SkiaViewNativeId } from '@shopify/react-native-skia/src/views/SkiaViewNativeId';

// Skia 캔버스 번호를 앱을 불러올 때마다 겹치지 않게 시작한다 (2026-12-18).
// Skia는 JS를 불러올 때마다 캔버스 번호를 1000부터 다시 매기는데, 휴대폰 쪽 캔버스 목록은 Reload해도 남는다.
// 그래서 Reload 뒤 첫 캔버스가 지난번 캔버스와 같은 번호를 받고, 지난번 캔버스가 뒤늦게 정리되며
// 그 번호 등록을 지워 버려 판이 계속 빈 화면으로 남았다 (두 번째 진입은 새 번호라 정상).
// 번호는 정수(32비트) 안에 있어야 해서 1000 단위로 띄운 10억 아래 값에서 시작한다.
const ID_STEP = 1000;
const ID_SLOTS = 1_000_000;

export function startSkiaViewIdsFresh(): void {
  SkiaViewNativeId.current = ID_STEP + (Date.now() % ID_SLOTS) * ID_STEP;
}
