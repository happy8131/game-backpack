import { StyleSheet, Text, View } from 'react-native';

import { useI18n, type MessageKey } from '@/i18n';

import { BOOST_SPEED, SPEED_TO_KMH } from './physics';
import type { SpeedState } from './world';

// 속도계 (도로 왼쪽 아래에 반투명하게 겹침): 지금 속도 km/h와 막대.
// 부스터면 주황 ▲, 느려졌으면 빨강 ▼과 까닭(부딪힘·길 밖·미끄러짐·돌길·막힘)을 보여 준다 (2026-12-18 사용자 요청)

const MAX_KMH = Math.round(BOOST_SPEED * SPEED_TO_KMH);

const STATE_LABELS: Record<Exclude<SpeedState, 'normal'>, MessageKey> = {
  boost: 'roadRacer.speed.boost',
  hit: 'roadRacer.speed.hit',
  offRoad: 'roadRacer.speed.offRoad',
  slip: 'roadRacer.speed.slip',
  rough: 'roadRacer.speed.rough',
  blocked: 'roadRacer.speed.blocked',
};

const NORMAL = '#ffffff';
const BOOST = '#ffa94d';
const SLOW = '#ff6b6b';

type SpeedometerProps = {
  speed: number;
  state: SpeedState;
};

export function Speedometer({ speed, state }: SpeedometerProps) {
  const { t } = useI18n();
  const color = state === 'normal' ? NORMAL : state === 'boost' ? BOOST : SLOW;
  const label = state === 'normal' ? null : `${state === 'boost' ? '▲' : '▼'} ${t(STATE_LABELS[state])}`;
  const fill = Math.min(1, speed / MAX_KMH);
  return (
    <View
      pointerEvents="none"
      style={styles.box}
      accessibilityLabel={t('roadRacer.speed.label', { speed })}>
      <View style={styles.numberRow}>
        <Text style={[styles.number, { color }]}>{speed}</Text>
        <Text style={styles.unit}>km/h</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${fill * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.state, { color }]} numberOfLines={1}>
        {label ?? ' '}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    left: 10,
    bottom: 12,
    width: 104,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  numberRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  number: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  bar: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
    marginTop: 2,
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  state: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 3,
  },
});
