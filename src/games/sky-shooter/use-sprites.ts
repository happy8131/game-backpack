import { useSkiaImages, type SkiaImageSet } from '../action/use-skia-images';
import { SPRITE_SOURCES, type SpriteName } from './sprites';

// 비행기 슈팅 그림을 모두 불러온다 (로딩 화면에서 미리 불러 둠, loading.ts). 웹에서는 그림을 불러오지 않는다
export function useSkyShooterSprites(): SkiaImageSet<SpriteName> {
  return useSkiaImages(SPRITE_SOURCES);
}
