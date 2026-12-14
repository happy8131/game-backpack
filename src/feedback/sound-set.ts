import { createAudioPlayer, type AudioPlayer, type AudioSource } from 'expo-audio';
import { useEffect } from 'react';

import { getFeedbackSettings } from './settings';

// 효과음 묶음. 공통 효과음(common-sounds.ts)과 게임별 효과음(src/games/<게임>/sounds.ts)이 각각 하나씩 만든다.
// 값이 null인 소리는 아직 소재가 없는 것으로 보고 조용히 넘어간다.
export type SoundSources<Name extends string> = Record<Name, AudioSource | null>;

export type SoundSet<Name extends string> = {
  // 효과음 재생. 같은 소리를 빠르게 다시 부르면 처음부터 다시 낸다.
  play: (name: Name) => void;
  // 처음 누를 때 늦게 나지 않도록 미리 불러 둔다
  preload: () => void;
  // 다 쓴 뒤 메모리에서 내린다 (다시 play하면 새로 불러옴)
  unload: () => void;
};

export function createSoundSet<Name extends string>(sources: SoundSources<Name>): SoundSet<Name> {
  const players = new Map<Name, AudioPlayer>();

  const getPlayer = (name: Name): AudioPlayer | null => {
    const existing = players.get(name);
    if (existing) return existing;
    const source = sources[name];
    if (source == null) return null;
    const player = createAudioPlayer(source);
    players.set(name, player);
    return player;
  };

  return {
    play(name) {
      if (!getFeedbackSettings().soundEffects) return;
      try {
        const player = getPlayer(name);
        if (!player) return;
        // 끝까지 재생된 플레이어는 맨 앞으로 되감아야 다시 소리가 난다.
        // iOS는 허용 오차를 안 주면 0초 근처 아무 데로나 되감고, 되감기는 비동기라서
        // 바로 play()를 부르면 끝 위치에서 재생돼 소리가 나지 않을 때가 있다.
        // 그래서 오차 0으로 정확히 되감은 뒤에 재생한다.
        // 되감는 사이에 화면을 나가 플레이어가 내려가면 play()가 실패할 수 있어 조용히 넘긴다
        const playSafely = () => {
          try {
            player.play();
          } catch {}
        };
        player.seekTo(0, 0, 0).then(playSafely, playSafely);
      } catch {
        // 소리 재생 실패는 게임 진행에 영향을 주지 않는다
      }
    },
    preload() {
      try {
        (Object.keys(sources) as Name[]).forEach(getPlayer);
      } catch {
        // 미리 불러오기에 실패해도 재생할 때 다시 시도한다
      }
    },
    unload() {
      players.forEach((player) => player.remove());
      players.clear();
    },
  };
}

// 게임 화면이 떠 있는 동안만 그 게임의 효과음을 메모리에 올려 둔다
export function useSoundSet<Name extends string>(soundSet: SoundSet<Name>): void {
  useEffect(() => {
    soundSet.preload();
    return () => soundSet.unload();
  }, [soundSet]);
}
