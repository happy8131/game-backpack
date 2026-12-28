import type { SkImage } from '@shopify/react-native-skia';

// 정글 모험 그림 (2026-12-28, 사용자가 만든 2D 카툰 그림). preview/jungle/*.jpg → npm run sprites -- jungle → assets/images/games/jungle/.
// 모두 오른쪽을 본다 (왼쪽은 뒤집어 그림). 크기·중심은 sprite-poses.ts

// 두 주인공이 똑같이 가진 동작
export type HeroPoseName =
  | 'idle'
  | 'walk1'
  | 'walk2'
  | 'walk3'
  | 'walk4'
  | 'jump'
  | 'fall'
  | 'roll'
  | 'carry'
  | 'carry1'
  | 'carry2'
  | 'carry3'
  | 'carry4'
  | 'throw'
  | 'vine'
  | 'ride'
  | 'down';

export type JungleSpriteName =
  | `bear-${HeroPoseName}`
  | `squirrel-${HeroPoseName}`
  | 'squirrel-glide'
  | 'boar-idle'
  | `boar-run${1 | 2 | 3 | 4}`
  | 'boar-jump'
  | 'boar-charge'
  | 'kangaroo-idle'
  | `kangaroo-hop${1 | 2 | 3 | 4}`
  | 'kangaroo-jump';

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const JUNGLE_SPRITE_SOURCES: Record<JungleSpriteName, number> = {
  'bear-idle': require('@/assets/images/games/jungle/bear-idle.png'),
  'bear-walk1': require('@/assets/images/games/jungle/bear-walk1.png'),
  'bear-walk2': require('@/assets/images/games/jungle/bear-walk2.png'),
  'bear-walk3': require('@/assets/images/games/jungle/bear-walk3.png'),
  'bear-walk4': require('@/assets/images/games/jungle/bear-walk4.png'),
  'bear-jump': require('@/assets/images/games/jungle/bear-jump.png'),
  'bear-fall': require('@/assets/images/games/jungle/bear-fall.png'),
  'bear-roll': require('@/assets/images/games/jungle/bear-roll.png'),
  'bear-carry': require('@/assets/images/games/jungle/bear-carry.png'),
  'bear-carry1': require('@/assets/images/games/jungle/bear-carry1.png'),
  'bear-carry2': require('@/assets/images/games/jungle/bear-carry2.png'),
  'bear-carry3': require('@/assets/images/games/jungle/bear-carry3.png'),
  'bear-carry4': require('@/assets/images/games/jungle/bear-carry4.png'),
  'bear-throw': require('@/assets/images/games/jungle/bear-throw.png'),
  'bear-vine': require('@/assets/images/games/jungle/bear-vine.png'),
  'bear-ride': require('@/assets/images/games/jungle/bear-ride.png'),
  'bear-down': require('@/assets/images/games/jungle/bear-down.png'),
  'squirrel-idle': require('@/assets/images/games/jungle/squirrel-idle.png'),
  'squirrel-walk1': require('@/assets/images/games/jungle/squirrel-walk1.png'),
  'squirrel-walk2': require('@/assets/images/games/jungle/squirrel-walk2.png'),
  'squirrel-walk3': require('@/assets/images/games/jungle/squirrel-walk3.png'),
  'squirrel-walk4': require('@/assets/images/games/jungle/squirrel-walk4.png'),
  'squirrel-jump': require('@/assets/images/games/jungle/squirrel-jump.png'),
  'squirrel-fall': require('@/assets/images/games/jungle/squirrel-fall.png'),
  'squirrel-roll': require('@/assets/images/games/jungle/squirrel-roll.png'),
  'squirrel-carry': require('@/assets/images/games/jungle/squirrel-carry.png'),
  'squirrel-carry1': require('@/assets/images/games/jungle/squirrel-carry1.png'),
  'squirrel-carry2': require('@/assets/images/games/jungle/squirrel-carry2.png'),
  'squirrel-carry3': require('@/assets/images/games/jungle/squirrel-carry3.png'),
  'squirrel-carry4': require('@/assets/images/games/jungle/squirrel-carry4.png'),
  'squirrel-throw': require('@/assets/images/games/jungle/squirrel-throw.png'),
  'squirrel-vine': require('@/assets/images/games/jungle/squirrel-vine.png'),
  'squirrel-ride': require('@/assets/images/games/jungle/squirrel-ride.png'),
  'squirrel-down': require('@/assets/images/games/jungle/squirrel-down.png'),
  'squirrel-glide': require('@/assets/images/games/jungle/squirrel-glide.png'),
  'boar-idle': require('@/assets/images/games/jungle/boar-idle.png'),
  'boar-run1': require('@/assets/images/games/jungle/boar-run1.png'),
  'boar-run2': require('@/assets/images/games/jungle/boar-run2.png'),
  'boar-run3': require('@/assets/images/games/jungle/boar-run3.png'),
  'boar-run4': require('@/assets/images/games/jungle/boar-run4.png'),
  'boar-jump': require('@/assets/images/games/jungle/boar-jump.png'),
  'boar-charge': require('@/assets/images/games/jungle/boar-charge.png'),
  'kangaroo-idle': require('@/assets/images/games/jungle/kangaroo-idle.png'),
  'kangaroo-hop1': require('@/assets/images/games/jungle/kangaroo-hop1.png'),
  'kangaroo-hop2': require('@/assets/images/games/jungle/kangaroo-hop2.png'),
  'kangaroo-hop3': require('@/assets/images/games/jungle/kangaroo-hop3.png'),
  'kangaroo-hop4': require('@/assets/images/games/jungle/kangaroo-hop4.png'),
  'kangaroo-jump': require('@/assets/images/games/jungle/kangaroo-jump.png'),
};

export type JungleSprites = Record<JungleSpriteName, SkImage | null>;
