import type { ImageSourcePropType } from 'react-native';

import type { JungleWorldId } from './worlds';

// 월드 지도 그림 (2026-12-31, 도트 216x352점을 4배로 키워 저장). 길과 스테이지 자리는 worlds.ts의 path와 맞춰 그렸다.
// 만드는 도구: preview/jungle/codixel/tools/map
export const MAP_IMAGES: Record<JungleWorldId, ImageSourcePropType> = {
  jungle: require('@/assets/images/games/jungle/worlds/jungle/map-jungle.png'),
  cave: require('@/assets/images/games/jungle/worlds/cave/map-cave.png'),
  waterfall: require('@/assets/images/games/jungle/worlds/waterfall/map-waterfall.png'),
  snow: require('@/assets/images/games/jungle/worlds/snow/map-snow.png'),
};

const MAP_ASPECT = 352 / 216;
// 화면을 채우려고 그림 가장자리를 잘라도 되는 정도. 더 넓은 화면(태블릿)은 옆에 바탕색을 남겨 스테이지 자리가 잘리지 않게
const MAX_CROP = 1.12;

export type MapFrame = { left: number; top: number; width: number; height: number };

// 화면에서 지도 그림이 놓이는 자리 (비율 유지, 가운데). 길과 스테이지 자리도 이 안에서 잰다
export function mapFrame(width: number, height: number): MapFrame {
  const cover = Math.max(width, height / MAP_ASPECT);
  const contain = Math.min(width, height / MAP_ASPECT);
  const frameWidth = Math.min(cover, contain * MAX_CROP);
  const frameHeight = frameWidth * MAP_ASPECT;
  return { left: (width - frameWidth) / 2, top: (height - frameHeight) / 2, width: frameWidth, height: frameHeight };
}
