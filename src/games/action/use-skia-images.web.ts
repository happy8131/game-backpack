import type { SkImage } from '@shopify/react-native-skia';

// 웹 전용: 웹에서는 Skia가 없어 그림을 불러오면 앱이 멈춘다 (액션 게임은 웹에서 돌지 않고 안내만 보여 줌).
// 그림은 모두 null(도형으로 그림)이고, 바로 준비된 것으로 본다
export type SkiaImageSet<Name extends string> = {
  images: Record<Name, SkImage | null>;
  ready: boolean;
};

export function preloadSkiaImages(_sources: Record<string, number>): Promise<void> {
  return Promise.resolve();
}

export function useSkiaImages<Name extends string>(sources: Record<Name, number>): SkiaImageSet<Name> {
  const images = {} as Record<Name, SkImage | null>;
  for (const name of Object.keys(sources) as Name[]) images[name] = null;
  return { images, ready: true };
}
