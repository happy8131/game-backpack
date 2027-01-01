import type { SkImage } from '@shopify/react-native-skia';

import { JUNGLE_STAGE_SOURCES, type StageSpriteName } from './stage-sprites';

// 정글 모험 그림 (2026-12-30 도트로 바꿈). 도트 한 점을 3x3칸으로 키워 저장해 화면에서 흐려지지 않는다.
// 만드는 도구: preview/jungle/codixel/tools (npm run sprites는 이 그림들을 건드리지 않음)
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
  | 'kangaroo-jump'
  | 'peacock-idle'
  | `peacock-run${1 | 2 | 3 | 4}`
  | `peacock-flap${1 | 2 | 3}`
  | 'mole-idle'
  | `mole-walk${1 | 2 | 3 | 4}`
  | 'snake-walk1'
  | 'snake-walk2'
  | 'snake-walk3'
  | 'snake-walk4'
  | 'snake-coil'
  | 'snake-leap'
  | 'lizard-crouch'
  | 'lizard-leap'
  | 'lizard-fall'
  | 'guard-walk1'
  | 'guard-walk2'
  | 'guard-walk3'
  | 'guard-walk4'
  | 'guard-doze'
  | 'guard-curl'
  | 'guard-ball1'
  | 'guard-ball2'
  | 'newt-walk1'
  | 'newt-walk2'
  | 'newt-walk3'
  | 'newt-walk4'
  | 'frog-idle'
  | 'frog-jump'
  | 'beetle-idle'
  | `beetle-walk${1 | 2 | 3 | 4}`
  | `wasp-fly${1 | 2}`
  | `parrot-fly${1 | 2}`
  | 'parrot-spit'
  | `bat-fly${1 | 2}`
  | 'bat-hang'
  | 'pangolin-idle'
  | `pangolin-walk${1 | 2 | 3 | 4}`
  | 'pangolin-ball'
  | 'turtle-idle'
  | `turtle-walk${1 | 2 | 3 | 4}`
  | 'turtle-bite'
  | 'boss-mole-idle'
  | 'boss-mole-walk1'
  | 'boss-mole-walk2'
  | 'boss-mole-walk3'
  | 'boss-mole-walk4'
  | 'boss-mole-laugh'
  | 'boss-mole-hurt'
  | 'boss-mole-mound'
  | 'boss-mole-bare'
  | 'boss-mole-red-idle'
  | `boss-mole-red-walk${1 | 2 | 3 | 4}`
  | 'boss-bat-fly1'
  | 'boss-bat-fly2'
  | 'boss-bat-swoop'
  | 'boss-bat-stunned'
  | 'boss-bat-hang'
  | 'boss-turtle-idle'
  | 'boss-turtle-walk1'
  | 'boss-turtle-walk2'
  | 'boss-turtle-walk3'
  | 'boss-turtle-walk4'
  | 'boss-turtle-windup'
  | 'boss-turtle-bite'
  | 'boss-turtle-stuck'
  | 'boss-turtle-hurt'
  | 'boss-queen-fly1'
  | 'boss-queen-fly2'
  | 'boss-queen-swoop'
  | 'boss-queen-hurt';

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const JUNGLE_SPRITE_SOURCES: Record<JungleSpriteName | StageSpriteName, number> = {
  ...JUNGLE_STAGE_SOURCES,
  'bear-idle': require('@/assets/images/games/jungle/characters/bear/bear-idle.png'),
  'bear-walk1': require('@/assets/images/games/jungle/characters/bear/bear-walk1.png'),
  'bear-walk2': require('@/assets/images/games/jungle/characters/bear/bear-walk2.png'),
  'bear-walk3': require('@/assets/images/games/jungle/characters/bear/bear-walk3.png'),
  'bear-walk4': require('@/assets/images/games/jungle/characters/bear/bear-walk4.png'),
  'bear-jump': require('@/assets/images/games/jungle/characters/bear/bear-jump.png'),
  'bear-fall': require('@/assets/images/games/jungle/characters/bear/bear-fall.png'),
  'bear-roll': require('@/assets/images/games/jungle/characters/bear/bear-roll.png'),
  'bear-carry': require('@/assets/images/games/jungle/characters/bear/bear-carry.png'),
  'bear-carry1': require('@/assets/images/games/jungle/characters/bear/bear-carry1.png'),
  'bear-carry2': require('@/assets/images/games/jungle/characters/bear/bear-carry2.png'),
  'bear-carry3': require('@/assets/images/games/jungle/characters/bear/bear-carry3.png'),
  'bear-carry4': require('@/assets/images/games/jungle/characters/bear/bear-carry4.png'),
  'bear-throw': require('@/assets/images/games/jungle/characters/bear/bear-throw.png'),
  'bear-vine': require('@/assets/images/games/jungle/characters/bear/bear-vine.png'),
  'bear-ride': require('@/assets/images/games/jungle/characters/bear/bear-ride.png'),
  'bear-down': require('@/assets/images/games/jungle/characters/bear/bear-down.png'),
  'squirrel-idle': require('@/assets/images/games/jungle/characters/squirrel/squirrel-idle.png'),
  'squirrel-walk1': require('@/assets/images/games/jungle/characters/squirrel/squirrel-walk1.png'),
  'squirrel-walk2': require('@/assets/images/games/jungle/characters/squirrel/squirrel-walk2.png'),
  'squirrel-walk3': require('@/assets/images/games/jungle/characters/squirrel/squirrel-walk3.png'),
  'squirrel-walk4': require('@/assets/images/games/jungle/characters/squirrel/squirrel-walk4.png'),
  'squirrel-jump': require('@/assets/images/games/jungle/characters/squirrel/squirrel-jump.png'),
  'squirrel-fall': require('@/assets/images/games/jungle/characters/squirrel/squirrel-fall.png'),
  'squirrel-roll': require('@/assets/images/games/jungle/characters/squirrel/squirrel-roll.png'),
  'squirrel-carry': require('@/assets/images/games/jungle/characters/squirrel/squirrel-carry.png'),
  'squirrel-carry1': require('@/assets/images/games/jungle/characters/squirrel/squirrel-carry1.png'),
  'squirrel-carry2': require('@/assets/images/games/jungle/characters/squirrel/squirrel-carry2.png'),
  'squirrel-carry3': require('@/assets/images/games/jungle/characters/squirrel/squirrel-carry3.png'),
  'squirrel-carry4': require('@/assets/images/games/jungle/characters/squirrel/squirrel-carry4.png'),
  'squirrel-throw': require('@/assets/images/games/jungle/characters/squirrel/squirrel-throw.png'),
  'squirrel-vine': require('@/assets/images/games/jungle/characters/squirrel/squirrel-vine.png'),
  'squirrel-ride': require('@/assets/images/games/jungle/characters/squirrel/squirrel-ride.png'),
  'squirrel-down': require('@/assets/images/games/jungle/characters/squirrel/squirrel-down.png'),
  'squirrel-glide': require('@/assets/images/games/jungle/characters/squirrel/squirrel-glide.png'),
  'boar-idle': require('@/assets/images/games/jungle/rides/boar/boar-idle.png'),
  'boar-run1': require('@/assets/images/games/jungle/rides/boar/boar-run1.png'),
  'boar-run2': require('@/assets/images/games/jungle/rides/boar/boar-run2.png'),
  'boar-run3': require('@/assets/images/games/jungle/rides/boar/boar-run3.png'),
  'boar-run4': require('@/assets/images/games/jungle/rides/boar/boar-run4.png'),
  'boar-jump': require('@/assets/images/games/jungle/rides/boar/boar-jump.png'),
  'boar-charge': require('@/assets/images/games/jungle/rides/boar/boar-charge.png'),
  'kangaroo-idle': require('@/assets/images/games/jungle/rides/kangaroo/kangaroo-idle.png'),
  'kangaroo-hop1': require('@/assets/images/games/jungle/rides/kangaroo/kangaroo-hop1.png'),
  'kangaroo-hop2': require('@/assets/images/games/jungle/rides/kangaroo/kangaroo-hop2.png'),
  'kangaroo-hop3': require('@/assets/images/games/jungle/rides/kangaroo/kangaroo-hop3.png'),
  'kangaroo-hop4': require('@/assets/images/games/jungle/rides/kangaroo/kangaroo-hop4.png'),
  'kangaroo-jump': require('@/assets/images/games/jungle/rides/kangaroo/kangaroo-jump.png'),
  // 공작새는 임시 그림 (tools/stage/peacock-temp.js). 사용자 그림이 오면 같은 이름으로 바꾼다
  'peacock-idle': require('@/assets/images/games/jungle/rides/peacock/peacock-idle.png'),
  'peacock-run1': require('@/assets/images/games/jungle/rides/peacock/peacock-run1.png'),
  'peacock-run2': require('@/assets/images/games/jungle/rides/peacock/peacock-run2.png'),
  'peacock-run3': require('@/assets/images/games/jungle/rides/peacock/peacock-run3.png'),
  'peacock-run4': require('@/assets/images/games/jungle/rides/peacock/peacock-run4.png'),
  'peacock-flap1': require('@/assets/images/games/jungle/rides/peacock/peacock-flap1.png'),
  'peacock-flap2': require('@/assets/images/games/jungle/rides/peacock/peacock-flap2.png'),
  'peacock-flap3': require('@/assets/images/games/jungle/rides/peacock/peacock-flap3.png'),
  'mole-idle': require('@/assets/images/games/jungle/mobs/mole/mole-idle.png'),
  'mole-walk1': require('@/assets/images/games/jungle/mobs/mole/mole-walk1.png'),
  'mole-walk2': require('@/assets/images/games/jungle/mobs/mole/mole-walk2.png'),
  'mole-walk3': require('@/assets/images/games/jungle/mobs/mole/mole-walk3.png'),
  'mole-walk4': require('@/assets/images/games/jungle/mobs/mole/mole-walk4.png'),
  'snake-walk1': require('@/assets/images/games/jungle/mobs/snake/snake-walk1.png'),
  'snake-walk2': require('@/assets/images/games/jungle/mobs/snake/snake-walk2.png'),
  'snake-walk3': require('@/assets/images/games/jungle/mobs/snake/snake-walk3.png'),
  'snake-walk4': require('@/assets/images/games/jungle/mobs/snake/snake-walk4.png'),
  'snake-coil': require('@/assets/images/games/jungle/mobs/snake/snake-coil.png'),
  'snake-leap': require('@/assets/images/games/jungle/mobs/snake/snake-leap.png'),
  'lizard-crouch': require('@/assets/images/games/jungle/mobs/lizard/lizard-crouch.png'),
  'lizard-leap': require('@/assets/images/games/jungle/mobs/lizard/lizard-leap.png'),
  'lizard-fall': require('@/assets/images/games/jungle/mobs/lizard/lizard-fall.png'),
  'guard-walk1': require('@/assets/images/games/jungle/mobs/guard/guard-walk1.png'),
  'guard-walk2': require('@/assets/images/games/jungle/mobs/guard/guard-walk2.png'),
  'guard-walk3': require('@/assets/images/games/jungle/mobs/guard/guard-walk3.png'),
  'guard-walk4': require('@/assets/images/games/jungle/mobs/guard/guard-walk4.png'),
  'guard-doze': require('@/assets/images/games/jungle/mobs/guard/guard-doze.png'),
  'guard-curl': require('@/assets/images/games/jungle/mobs/guard/guard-curl.png'),
  'guard-ball1': require('@/assets/images/games/jungle/mobs/guard/guard-ball1.png'),
  'guard-ball2': require('@/assets/images/games/jungle/mobs/guard/guard-ball2.png'),
  'newt-walk1': require('@/assets/images/games/jungle/mobs/newt/newt-walk1.png'),
  'newt-walk2': require('@/assets/images/games/jungle/mobs/newt/newt-walk2.png'),
  'newt-walk3': require('@/assets/images/games/jungle/mobs/newt/newt-walk3.png'),
  'newt-walk4': require('@/assets/images/games/jungle/mobs/newt/newt-walk4.png'),
  'frog-idle': require('@/assets/images/games/jungle/mobs/frog/frog-idle.png'),
  'frog-jump': require('@/assets/images/games/jungle/mobs/frog/frog-jump.png'),
  'beetle-idle': require('@/assets/images/games/jungle/mobs/beetle/beetle-idle.png'),
  'beetle-walk1': require('@/assets/images/games/jungle/mobs/beetle/beetle-walk1.png'),
  'beetle-walk2': require('@/assets/images/games/jungle/mobs/beetle/beetle-walk2.png'),
  'beetle-walk3': require('@/assets/images/games/jungle/mobs/beetle/beetle-walk3.png'),
  'beetle-walk4': require('@/assets/images/games/jungle/mobs/beetle/beetle-walk4.png'),
  'wasp-fly1': require('@/assets/images/games/jungle/mobs/wasp/wasp-fly1.png'),
  'wasp-fly2': require('@/assets/images/games/jungle/mobs/wasp/wasp-fly2.png'),
  'parrot-fly1': require('@/assets/images/games/jungle/mobs/parrot/parrot-fly1.png'),
  'parrot-fly2': require('@/assets/images/games/jungle/mobs/parrot/parrot-fly2.png'),
  'parrot-spit': require('@/assets/images/games/jungle/mobs/parrot/parrot-spit.png'),
  'bat-fly1': require('@/assets/images/games/jungle/mobs/bat/bat-fly1.png'),
  'bat-fly2': require('@/assets/images/games/jungle/mobs/bat/bat-fly2.png'),
  'bat-hang': require('@/assets/images/games/jungle/mobs/bat/bat-hang.png'),
  'pangolin-idle': require('@/assets/images/games/jungle/mobs/pangolin/pangolin-idle.png'),
  'pangolin-walk1': require('@/assets/images/games/jungle/mobs/pangolin/pangolin-walk1.png'),
  'pangolin-walk2': require('@/assets/images/games/jungle/mobs/pangolin/pangolin-walk2.png'),
  'pangolin-walk3': require('@/assets/images/games/jungle/mobs/pangolin/pangolin-walk3.png'),
  'pangolin-walk4': require('@/assets/images/games/jungle/mobs/pangolin/pangolin-walk4.png'),
  'pangolin-ball': require('@/assets/images/games/jungle/mobs/pangolin/pangolin-ball.png'),
  'turtle-idle': require('@/assets/images/games/jungle/mobs/turtle/turtle-idle.png'),
  'turtle-walk1': require('@/assets/images/games/jungle/mobs/turtle/turtle-walk1.png'),
  'turtle-walk2': require('@/assets/images/games/jungle/mobs/turtle/turtle-walk2.png'),
  'turtle-walk3': require('@/assets/images/games/jungle/mobs/turtle/turtle-walk3.png'),
  'turtle-walk4': require('@/assets/images/games/jungle/mobs/turtle/turtle-walk4.png'),
  'turtle-bite': require('@/assets/images/games/jungle/mobs/turtle/turtle-bite.png'),
  'boss-mole-idle': require('@/assets/images/games/jungle/bosses/mole/boss-mole-idle.png'),
  'boss-mole-walk1': require('@/assets/images/games/jungle/bosses/mole/boss-mole-walk1.png'),
  'boss-mole-walk2': require('@/assets/images/games/jungle/bosses/mole/boss-mole-walk2.png'),
  'boss-mole-walk3': require('@/assets/images/games/jungle/bosses/mole/boss-mole-walk3.png'),
  'boss-mole-walk4': require('@/assets/images/games/jungle/bosses/mole/boss-mole-walk4.png'),
  'boss-mole-laugh': require('@/assets/images/games/jungle/bosses/mole/boss-mole-laugh.png'),
  'boss-mole-hurt': require('@/assets/images/games/jungle/bosses/mole/boss-mole-hurt.png'),
  'boss-mole-mound': require('@/assets/images/games/jungle/bosses/mole/boss-mole-mound.png'),
  // 왕관이 벗겨진 모습, 한 번 남았을 때의 빨간 얼굴
  'boss-mole-bare': require('@/assets/images/games/jungle/bosses/mole/boss-mole-bare.png'),
  'boss-mole-red-idle': require('@/assets/images/games/jungle/bosses/mole/boss-mole-red-idle.png'),
  'boss-mole-red-walk1': require('@/assets/images/games/jungle/bosses/mole/boss-mole-red-walk1.png'),
  'boss-mole-red-walk2': require('@/assets/images/games/jungle/bosses/mole/boss-mole-red-walk2.png'),
  'boss-mole-red-walk3': require('@/assets/images/games/jungle/bosses/mole/boss-mole-red-walk3.png'),
  'boss-mole-red-walk4': require('@/assets/images/games/jungle/bosses/mole/boss-mole-red-walk4.png'),
  'boss-bat-fly1': require('@/assets/images/games/jungle/bosses/bat/boss-bat-fly1.png'),
  'boss-bat-fly2': require('@/assets/images/games/jungle/bosses/bat/boss-bat-fly2.png'),
  'boss-bat-swoop': require('@/assets/images/games/jungle/bosses/bat/boss-bat-swoop.png'),
  'boss-bat-stunned': require('@/assets/images/games/jungle/bosses/bat/boss-bat-stunned.png'),
  'boss-bat-hang': require('@/assets/images/games/jungle/bosses/bat/boss-bat-hang.png'),
  'boss-turtle-idle': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-idle.png'),
  'boss-turtle-walk1': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-walk1.png'),
  'boss-turtle-walk2': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-walk2.png'),
  'boss-turtle-walk3': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-walk3.png'),
  'boss-turtle-walk4': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-walk4.png'),
  'boss-turtle-windup': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-windup.png'),
  'boss-turtle-bite': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-bite.png'),
  'boss-turtle-stuck': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-stuck.png'),
  'boss-turtle-hurt': require('@/assets/images/games/jungle/bosses/turtle/boss-turtle-hurt.png'),
  'boss-queen-fly1': require('@/assets/images/games/jungle/bosses/queen/boss-queen-fly1.png'),
  'boss-queen-fly2': require('@/assets/images/games/jungle/bosses/queen/boss-queen-fly2.png'),
  'boss-queen-swoop': require('@/assets/images/games/jungle/bosses/queen/boss-queen-swoop.png'),
  'boss-queen-hurt': require('@/assets/images/games/jungle/bosses/queen/boss-queen-hurt.png'),
};

export type JungleSprites = Record<JungleSpriteName | StageSpriteName, SkImage | null>;
