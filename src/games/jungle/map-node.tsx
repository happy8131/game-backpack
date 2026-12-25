import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

// 지도 위 스테이지 자리 하나 (참고 그림처럼):
// - 안 깬 자리: 빈 동그라미 (보스 자리는 굵은 빨간 테두리 + 깃발)
// - 깬 자리: 그 코스 대표 몹 얼굴 + 받은 별. 막 깬 자리(pop)는 얼굴이 톡 튀어나온다
// - 구독 밖: 🔒, 아직 안 만든 코스: 🔜
export type MapNodeState = 'cleared' | 'open' | 'closed' | 'locked' | 'soon';

type MapNodeProps = {
  x: number;
  y: number;
  state: MapNodeState;
  boss: boolean;
  face: string;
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
      style={[styles.node, { left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2 }, boss && styles.boss, selected && styles.selected]}>
      {state === 'cleared' ? (
        <Animated.View entering={pop ? ZoomIn.delay(250).springify() : undefined} style={styles.faceBox}>
          <Text style={[styles.face, boss && styles.bossFace]}>{face}</Text>
        </Animated.View>
      ) : state === 'locked' ? (
        <Text style={styles.mark}>🔒</Text>
      ) : state === 'soon' ? (
        <Text style={styles.mark}>🔜</Text>
      ) : boss ? (
        <Text style={styles.flag}>🚩</Text>
      ) : null}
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
    backgroundColor: 'rgba(255, 248, 230, 0.9)',
    borderWidth: 4,
    borderColor: '#8a5a2b',
  },
  boss: {
    borderColor: '#c62828',
    borderWidth: 5,
  },
  selected: {
    borderColor: '#ffd23f',
  },
  faceBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    fontSize: 26,
  },
  bossFace: {
    fontSize: 32,
  },
  mark: {
    fontSize: 20,
  },
  flag: {
    fontSize: 22,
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
