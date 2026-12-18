import { loadData, Skia, type SkImage } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';

// 여러 그림을 한 번에 불러온다 (액션 게임 공통). 이름 → 앱 안 그림(require 값)을 받아 이름 → Skia 그림으로 돌려준다.
// 한 번 불러온 그림 묶음은 기억해 두어, 로딩 화면에서 미리 불러 두면 게임이 열리자마자 그림으로 그린다
// (미리 안 불러 두면 잠깐 도형으로 그렸다가 그림으로 바뀌어 보였다, 2026-12-19 사용자 지적).
// 못 불러온 그림만 null (그 물체는 도형으로 그림).
// Skia는 이 파일이 읽힐 때가 아니라 불러올 때만 건드린다: 웹(Skia 없음)에서 파일을 읽기만 해도 앱이 멈추지 않게
export type SkiaImageSet<Name extends string> = {
  images: Record<Name, SkImage | null>;
  // 묶음을 다 불러왔는지 (다 불러오기 전에는 게임판을 그리지 않는다)
  ready: boolean;
};

type Sources = Record<string, number>;

const loaded = new Map<Sources, Record<string, SkImage | null>>();
const loading = new Map<Sources, Promise<Record<string, SkImage | null>>>();

function loadImage(source: number): Promise<SkImage | null> {
  try {
    return loadData(source, (data) => Skia.Image.MakeImageFromEncoded(data)).catch(() => null);
  } catch {
    return Promise.resolve(null);
  }
}

function loadSet(sources: Sources): Promise<Record<string, SkImage | null>> {
  const pending = loading.get(sources);
  if (pending) return pending;
  const names = Object.keys(sources);
  const promise = Promise.all(names.map((name) => loadImage(sources[name]))).then((images) => {
    const result: Record<string, SkImage | null> = {};
    names.forEach((name, index) => {
      result[name] = images[index];
    });
    loaded.set(sources, result);
    return result;
  });
  loading.set(sources, promise);
  return promise;
}

// 로딩 화면에서 미리 불러 둔다. 다 불러오면 끝나는 약속을 돌려준다
export function preloadSkiaImages(sources: Sources): Promise<void> {
  return loadSet(sources).then(() => undefined);
}

export function useSkiaImages<Name extends string>(sources: Record<Name, number>): SkiaImageSet<Name> {
  const [images, setImages] = useState(() => loaded.get(sources) as Record<Name, SkImage | null> | undefined);

  useEffect(() => {
    if (images) return;
    let alive = true;
    loadSet(sources).then((result) => {
      if (alive) setImages(result as Record<Name, SkImage | null>);
    });
    return () => {
      alive = false;
    };
  }, [sources, images]);

  return images ? { images, ready: true } : { images: emptyImages(sources), ready: false };
}

export function emptyImages<Name extends string>(sources: Record<Name, number>): Record<Name, SkImage | null> {
  const result = {} as Record<Name, SkImage | null>;
  for (const name of Object.keys(sources) as Name[]) result[name] = null;
  return result;
}
