import type { SkImage } from '@shopify/react-native-skia';

// 테니스 그림 (2026-12-22, 사용자가 만든 2D 카툰 그림). preview/tennis/*.jpg → npm run sprites → assets/images/games/tennis/.
// 나는 등을 보이는 빨간 옷, 상대는 얼굴을 보이는 파란 옷. 코트 선·네트는 판정과 맞추려고 코드로 그린다 (바닥만 무늬 그림)
export type TennisSpriteName =
  | 'player-me-ready'
  | 'player-me-run'
  | 'player-me-swing1'
  | 'player-me-swing2'
  | 'player-me-swing3'
  | 'player-me-serve'
  | 'player-me-serve-ready'
  | 'player-me-serve-toss'
  | 'player-ai-ready'
  | 'player-ai-run'
  | 'player-ai-swing'
  | 'player-ai-serve'
  | 'player-ai-serve-ready'
  | 'player-ai-serve-toss'
  | 'umpire'
  | 'tile-court'
  | 'tile-apron';

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const TENNIS_SPRITE_SOURCES: Record<TennisSpriteName, number> = {
  'player-me-ready': require('@/assets/images/games/tennis/player-me-ready.png'),
  'player-me-run': require('@/assets/images/games/tennis/player-me-run.png'),
  // 휘두르기 3장 (2026-12-23): 젖히기 → 맞히는 순간 → 마무리
  'player-me-swing1': require('@/assets/images/games/tennis/player-me-swing1.png'),
  'player-me-swing2': require('@/assets/images/games/tennis/player-me-swing2.png'),
  'player-me-swing3': require('@/assets/images/games/tennis/player-me-swing3.png'),
  'player-me-serve': require('@/assets/images/games/tennis/player-me-serve.png'),
  // 내 서브 (2026-12-22): 공 들고 준비(그림에 공이 있음) → 공 올리고 라켓 뒤로. 친 뒤는 휘두르기 마무리 그림
  'player-me-serve-ready': require('@/assets/images/games/tennis/player-me-serve-ready.png'),
  'player-me-serve-toss': require('@/assets/images/games/tennis/player-me-serve-toss.png'),
  'player-ai-ready': require('@/assets/images/games/tennis/player-ai-ready.png'),
  'player-ai-run': require('@/assets/images/games/tennis/player-ai-run.png'),
  'player-ai-swing': require('@/assets/images/games/tennis/player-ai-swing.png'),
  'player-ai-serve': require('@/assets/images/games/tennis/player-ai-serve.png'),
  // 상대 서브 (2026-12-23, 왼손잡이): 공 든 준비(그림에 공이 있음) → 공 올리고 라켓 뒤로
  'player-ai-serve-ready': require('@/assets/images/games/tennis/player-ai-serve-ready.png'),
  'player-ai-serve-toss': require('@/assets/images/games/tennis/player-ai-serve-toss.png'),
  // 심판 (2026-12-23): 높은 의자, 오른쪽(코트)을 본다
  umpire: require('@/assets/images/games/tennis/umpire.png'),
  'tile-court': require('@/assets/images/games/tennis/tile-court.jpg'),
  'tile-apron': require('@/assets/images/games/tennis/tile-apron.jpg'),
};

export type TennisSprites = Record<TennisSpriteName, SkImage | null>;

// 대회 화면(그림 그리기 밖, 보통 Image)에 쓰는 그림
export const TENNIS_UI_IMAGES = {
  banner: require('@/assets/images/games/tennis/banner-open.jpg'),
  trophy: require('@/assets/images/games/tennis/trophy.png'),
  racket: require('@/assets/images/games/tennis/button-racket.png'),
};
