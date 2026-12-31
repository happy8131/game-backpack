import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { JUNGLE_SPRITE_SOURCES, type JungleSpriteName } from './sprites';

// 지도 위 스테이지 자리 하나 (참고 그림처럼):
// 동그라미 테두리는 없다 (2026-12-31 사용자 요청). 고른 자리는 두 주인공이 서 있는 곳
// - 안 깬 자리: 점선보다 조금 큰 점 (보스 자리는 깃발)
// - 깬 자리: 그 코스 대표 몹 도트 그림 + 받은 별. 막 깬 자리(pop)는 얼굴이 톡 튀어나온다
// - 구독 밖: 🔒, 아직 안 만든 코스: 🔜
export type MapNodeState = 'cleared' | 'open' | 'closed' | 'locked' | 'soon';

type MapNodeProps = {
  x: number;
  y: number;
  state: MapNodeState;
  boss: boolean;
  face: JungleSpriteName;
  stars: number;
  pop: boolean;
  selected: boolean;
  label: string;
  onPress: () => void;
};

const SIZE = 46;

export function MapNode({ x, y, state, boss, face, stars, pop, selected, label, onPress }: MapNodeProps) {
  const size = boss ? SIZE + 10 : SIZE;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled: state === 'closed' || state === 'soon' }}
      hitSlop={6}
      style={[styles.node, { left: x - size / 2, top: y - size / 2, width: size, height: size }]}>
      {state === 'cleared' ? (
        <Animated.View entering={pop ? ZoomIn.delay(250).springify() : undefined} style={styles.faceBox}>
          <Image source={JUNGLE_SPRITE_SOURCES[face]} resizeMode="contain" style={boss ? styles.bossFace : styles.face} />
        </Animated.View>
      ) : state === 'locked' ? (
        <Text style={styles.mark}>🔒</Text>
      ) : state === 'soon' ? (
        <Text style={styles.mark}>🔜</Text>
      ) : boss ? (
        <Text style={styles.flag}>🚩</Text>
      ) : (
        <View style={styles.spot} />
      )}
      {state === 'cleared' && stars > 0 && (
        <View style={styles.stars} pointerEvents="none">
          <Text style={styles.starText}>{'★'.repeat(stars)}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  node: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 안 깬 자리: 점선(map-path.tsx)과 같은 모양을 크게
  spot: {
    width: 20,
    height: 15,
    borderRadius: 5,
    borderWidth: 2.5,
    borderColor: '#7a4a24',
    backgroundColor: '#fff0c8',
  },
  faceBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 몹은 길 위에 올라선 느낌이 나게 살짝 위로
  face: {
    width: 44,
    height: 40,
    marginBottom: 8,
  },
  bossFace: {
    width: 66,
    height: 58,
    marginBottom: 14,
  },
  mark: {
    fontSize: 24,
  },
  flag: {
    fontSize: 28,
  },
  stars: {
    position: 'absolute',
    bottom: -14,
    paddingHorizontal: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  starText: {
    color: '#ffd23f',
    fontSize: 10,
    fontWeight: '800',
  },
});
